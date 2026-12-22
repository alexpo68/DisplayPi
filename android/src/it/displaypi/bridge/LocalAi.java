package it.displaypi.bridge;

import com.google.mlkit.genai.common.DownloadCallback;
import com.google.mlkit.genai.common.FeatureStatus;
import com.google.mlkit.genai.common.GenAiException;
import com.google.mlkit.genai.prompt.GenerateContentRequest;
import com.google.mlkit.genai.prompt.GenerateContentResponse;
import com.google.mlkit.genai.prompt.Generation;
import com.google.mlkit.genai.prompt.TextPart;
import com.google.mlkit.genai.prompt.java.GenerativeModelFutures;
import org.json.JSONObject;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.FutureTask;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

/** Android AICore text generation. No API credentials or server inference. */
final class LocalAi {
    interface Listener {
        void receive(JSONObject message);
    }

    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final ConcurrentHashMap<String, Future<?>> calls = new ConcurrentHashMap<>();
    private final Listener listener;
    private GenerativeModelFutures model;

    LocalAi(Listener listener) {
        this.listener = listener;
    }

    private GenerativeModelFutures model() {
        if (model == null) model = GenerativeModelFutures.from(Generation.INSTANCE.getClient());
        return model;
    }

    private void emit(String id, String type, String key, String value) {
        try {
            JSONObject message = new JSONObject();
            message.put("id", id);
            message.put("type", type);
            message.put(key, value);
            listener.receive(message);
        } catch (Exception ignored) {}
    }

    private void run(String id, Job job) {
        FutureTask<Void> task = new FutureTask<>(() -> {
            try {
                job.perform();
            } catch (InterruptedException interrupted) {
                Thread.currentThread().interrupt();
            } catch (Exception | LinkageError error) {
                emit(id, "error", "message", "Gemini Nano non disponibile: verifica il modello locale o usa le API.");
            } finally {
                calls.remove(id);
            }
            return null;
        });
        calls.put(id, task);
        executor.execute(task);
    }

    interface Job {
        void perform() throws Exception;
    }

    private int checkStatus() throws Exception {
        return model().checkStatus().get(12, TimeUnit.SECONDS);
    }

    private String statusName(int status) {
        switch (status) {
            case FeatureStatus.AVAILABLE: return "available";
            case FeatureStatus.DOWNLOADABLE: return "downloadable";
            case FeatureStatus.DOWNLOADING: return "downloading";
            default: return "unavailable";
        }
    }

    void check(String id) {
        run(id, () -> emit(id, "status", "status", statusName(checkStatus())));
    }

    void generate(String id, String prompt, int maxChars) {
        run(id, () -> {
            int status = checkStatus();
            if (status == FeatureStatus.DOWNLOADABLE) {
                emit(id, "progress", "message", "Preparazione del modello Gemini Nano…");
                model().download(new DownloadCallback() {
                    private long total;

                    @Override public void onDownloadStarted(long bytesToDownload) {
                        total = bytesToDownload;
                    }

                    @Override public void onDownloadProgress(long downloaded) {
                        if (total > 0) {
                            emit(id, "progress", "message", "Download modello locale " +
                                Math.min(100, Math.round(100.0 * downloaded / total)) + "%");
                        }
                    }

                    @Override public void onDownloadFailed(GenAiException error) {
                        emit(id, "progress", "message", "Il download del modello non è riuscito.");
                    }
                }).get(10, TimeUnit.MINUTES);
                status = checkStatus();
            }
            if (status == FeatureStatus.DOWNLOADING) {
                emit(id, "progress", "message", "Download del modello in corso…");
                long deadline = System.currentTimeMillis() + 10 * 60 * 1000;
                while (status == FeatureStatus.DOWNLOADING && System.currentTimeMillis() < deadline) {
                    Thread.sleep(1500);
                    status = checkStatus();
                }
            }
            if (status != FeatureStatus.AVAILABLE) {
                emit(id, "error", "message", "Il modello locale non è pronto. Riprova o seleziona le API.");
                return;
            }
            emit(id, "progress", "message", "Generazione sul dispositivo…");
            GenerateContentRequest.Builder request = new GenerateContentRequest.Builder(new TextPart(prompt));
            request.setMaxOutputTokens(Math.max(32, Math.min(900, maxChars * 2)));
            GenerateContentResponse response = model().generateContent(request.build()).get(90, TimeUnit.SECONDS);
            if (response.getCandidates().isEmpty()) {
                emit(id, "error", "message", "Il modello locale non ha restituito un testo.");
                return;
            }
            String text = response.getCandidates().get(0).getText();
            if (text == null || text.trim().isEmpty()) {
                emit(id, "error", "message", "Il modello locale non ha restituito un testo.");
                return;
            }
            emit(id, "result", "text", text.trim());
        });
    }

    void cancel(String id) {
        Future<?> call = calls.remove(id);
        if (call != null) call.cancel(true);
    }

    void close() {
        for (String id : calls.keySet()) cancel(id);
        executor.shutdownNow();
    }
}
