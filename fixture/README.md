# Fixture Trainer

The trainer engine's test fixture: 30 questions for the Fixture Certificate,
an exam that does not exist.

Everything in this directory is what an app repo owns. `tools/build-fixture.sh`
lays these files over the engine's own (the ones listed in `MANIFEST`) to
assemble a complete app in `.fixture/`, and the engine's CI runs the bank
validator and the browser suite against it. See the engine README.
