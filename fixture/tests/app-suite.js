/* The fixture's own browser checks, run after the engine suite the way a
   real app's tests/app-suite.js is: the app-view surface (routing, the saved
   data slot, the notice) driven through the Notes tab. */
TestSuite.run(() => {
  const { t, q, nav } = TestSuite;
  nav('notes');
  t('an app view routes from its nav tab', !!q('.notes') && q('#tally').textContent === '0');
  q('#bump').click();
  t('an app view keeps its data in the saved state', Store.appData('notes').tally === 1
    && JSON.parse(localStorage.getItem(EXAM_CONFIG.storageKey)).app.notes.tally === 1);
  t('an app view can show a notice', !!q('#notice') && /Tally saved/.test(q('#notice').textContent));
  q('#notice button').click();
  t('a notice can be dismissed', !q('#notice'));
  t('app view data is part of a backup', JSON.parse(Store.exportJSON()).app.notes.tally === 1);
  nav('home');
  nav('notes');
  t('app view data is still there on return', q('#tally').textContent === '1');
  nav('home');
});
