package it.displaypi.bridge;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Exposes only temporary reference images explicitly shared by the user. */
public final class ReferenceProvider extends ContentProvider {
    static final String AUTHORITY = "it.displaypi.bridge.references";
    static final String DIRECTORY = "ai-references";

    @Override public boolean onCreate() { return true; }

    private File resolve(Uri uri) {
        String name = uri.getLastPathSegment();
        if (name == null || !name.matches("[a-zA-Z0-9_-]+\\.(jpg|png|webp)")) return null;
        return new File(new File(getContext().getCacheDir(), DIRECTORY), name);
    }
    @Override public String getType(Uri uri) {
        File file = resolve(uri);
        if (file == null) return null;
        String name = file.getName();
        return name.endsWith(".jpg") ? "image/jpeg" :
            name.endsWith(".png") ? "image/png" : "image/webp";
    }
    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File file = resolve(uri);
        if (!"r".equals(mode) || file == null || !file.isFile()) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri uri, String[] projection, String selection,
        String[] selectionArgs, String sortOrder) {
        File file = resolve(uri);
        if (file == null || !file.isFile()) return null;
        String[] columns = projection != null ? projection :
            new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor cursor = new MatrixCursor(columns);
        MatrixCursor.RowBuilder row = cursor.newRow();
        for (String column : columns) {
            row.add(OpenableColumns.DISPLAY_NAME.equals(column) ? file.getName() :
                OpenableColumns.SIZE.equals(column) ? file.length() : null);
        }
        return cursor;
    }
    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri uri, String selection, String[] args) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri uri, ContentValues values, String selection, String[] args) { throw new UnsupportedOperationException(); }
}
