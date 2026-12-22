const DisplayRenderer = (() => {
  function elementWidget(widget, editing = false, weather) {
    const node = document.createElement('div');
    node.className = 'widget';
    node.dataset.id = widget.id;
    Object.assign(node.style, {
      left: widget.x + 'px', top: widget.y + 'px', width: widget.w + 'px',
      height: widget.h + 'px', background: widget.bg, color: widget.color,
      fontFamily: widget.font, fontSize: widget.size + 'px', fontWeight: widget.bold ? 700 : 400,
      textAlign: widget.align, padding: widget.padding + 'px', borderRadius: widget.radius + 'px',
    });
    if (widget.type === 'image') {
      node.style.padding = '0';
      if (widget.asset) {
        const image = document.createElement('img');
        image.src = '/assets/' + widget.asset;
        image.alt = widget.name;
        image.draggable = false;
        image.style.objectFit = widget.imageFit;
        node.append(image);
      } else if (editing) {
        const placeholder = document.createElement('div');
        placeholder.className = 'widget-placeholder';
        placeholder.textContent = '＋  Aggiungi immagine';
        node.append(placeholder);
      }
    } else if (widget.type === 'weather') {
      node.append(WeatherView.element(widget,weather));
    } else {
      const content = document.createElement('div');
      content.className = 'widget-content';
      if (widget.type === 'clock') content.dataset.clock = 'true';
      else content.textContent = widget.text;
      node.append(content);
    }
    return node;
  }
  function fit(stage, shell, state, mode) {
    const scaleX = shell.clientWidth / state.width;
    const scaleY = shell.clientHeight / state.height;
    const restricted = mode === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
    const x = mode === 'stretch' ? scaleX : restricted;
    const y = mode === 'stretch' ? scaleY : restricted;
    stage.style.transform = 'translate(-50%,-50%) scale(' + x + ',' + y + ')';
    return x;
  }
  function render(stage, shell, state, options = {}) {
    Object.assign(stage.style, {width:state.width + 'px', height:state.height + 'px', background:state.background});
    stage.replaceChildren();
    for (const widget of state.widgets) {
      const node = elementWidget(widget, options.editing, state.weather);
      if (options.editing) {
        node.classList.add('editable-widget');
        if (widget.id === options.selected) {
          node.classList.add('selected');
          const handle = document.createElement('span');
          handle.className = 'resize-handle';
          handle.title = 'Ridimensiona';
          node.append(handle);
        }
      }
      stage.append(node);
    }
    updateClocks(stage);
    WeatherView.refresh(stage);
    return fit(stage, shell, state, options.editing ? 'contain' : state.fit);
  }
  function updateClocks(root) {
    const now = new Date();
    const text = now.toLocaleTimeString('it-IT', {hour:'2-digit', minute:'2-digit'});
    root.querySelectorAll('[data-clock]').forEach(node => {
      if (node.textContent !== text) node.textContent = text;
    });
  }
  return {render, fit, updateClocks};
})();
