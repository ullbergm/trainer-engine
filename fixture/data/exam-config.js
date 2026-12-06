/* Exam config for the fixture app: the made-up "Fixture Certificate". It
   exists so the engine's validator and browser suite have an app to run
   against in the engine's own CI, so it is written to touch the config
   surface rather than to be a good exam: a timed and an untimed mock exam, an
   exam with nothing written for it yet, a starter test, two test groups, a
   manual linked by page and one cited by reference with no URL.
   Loads after data/questions.js and data/pages.js and may read both. */
const BANK_SIZE = QUESTION_BANK.length;

const EXAM_CONFIG = {
  storageKey: 'fixture-trainer-v1',
  sessionKey: 'fixture-trainer-session',
  exportPrefix: 'fixture-progress',
  repo: 'https://github.com/ullbergm/trainer-engine',
  passMark: 0.7,
  allowedChoiceCounts: [2, 4],

  manuals: {
    default: {
      title: 'Fixture Handbook',
      cite: 'Handbook',
      short: 'Handbook',
      url: 'https://example.com/fixture-handbook.pdf',
      pages: HANDBOOK_PAGES,
    },
    // No URL: cited as plain text, by rule number.
    rules: {
      title: 'Fixture Rulebook',
      cite: 'Rulebook',
      short: 'Rules',
      citeByRef: true,
    },
  },

  exams: [
    // `minutes` puts the mock exam on the clock.
    { key: 'general', name: 'General Paper', sections: [1, 2, 3], count: 10, minutes: 15 },
    { key: 'advanced', name: 'Advanced Paper', sections: [], count: 10 },
    { key: 'rules', name: 'Rules Paper', sections: ['rules:1', 'rules:2'], count: 6 },
  ],
  tests: [
    { key: 'general', group: 'written', name: 'General Paper', note: 'the paper everyone sits first', sections: [1, 2, 3] },
    { key: 'advanced', group: 'written', name: 'Advanced Paper', sections: [] },
    { key: 'rules', group: 'practical', name: 'Rules Paper', sections: ['rules:1', 'rules:2'] },
  ],
  testGroups: [
    ['written', 'Written papers'],
    ['practical', 'Practical papers'],
  ],

  homeSubtitle: `${BANK_SIZE} questions for the Fixture Certificate, an exam that does not exist`,
  disclaimerHTML: 'This is the engine\'s test fixture, not a study tool. Nothing here prepares you for anything.',
  aboutIntroHTML: '<p>The fixture app is the smallest app the engine can run: a made-up exam with one of everything the engine treats specially, so a change to the engine is exercised in the engine\'s own CI before it reaches a real trainer.</p>',
  aboutCaveatHTML: '<p>The Fixture Certificate is not a real credential.</p>',
};
