# ECMAScript coverage policy

CrossJS tracks ECMAScript features as individual registry records (`es.*`). The
registry is not a substitute for the ECMAScript specification or the core-js
feature catalogue. New records must include the specification section, the
exact proposal/stage where applicable, implementation status, and runtime
verification evidence. Do not mark a feature `implemented` solely because a
native host implementation exists: distinguish `native`, `polyfilled`, and
`partial` in implementation notes and keep runtime support entries empty until
conformance tests have run on that runtime/version.

The current registry contains the initial four ECMAScript records. Full
core-js-aligned enumeration and Test262-backed conformance are outstanding.
