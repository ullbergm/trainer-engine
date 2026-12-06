/* The fixture's one app-owned tab, registered the way a real app's are
   (self.APP_VIEWS, before js/app.js loads). It does almost nothing, on
   purpose: it keeps a tally in the slot the engine hands it, which is the
   whole surface an app view has for saving anything — data(name) for the
   module's own object in the saved state, save() to persist it. */
self.APP_VIEWS = Object.assign(self.APP_VIEWS || {}, {
  notes({ view, esc, data, save, toast }) {
    const mine = data('notes');
    const draw = () => {
      view.innerHTML = `
        <div class="notes">
          <h2>Notes</h2>
          <p>Tally: <strong id="tally">${esc(mine.tally || 0)}</strong></p>
          <button class="btn primary" id="bump">Add one</button>
        </div>`;
      view.querySelector('#bump').addEventListener('click', () => {
        mine.tally = (mine.tally || 0) + 1;
        save();
        toast('Tally saved.');
        draw();
      });
    };
    draw();
  },
});
