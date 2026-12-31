import { interrupt } from 'crossjs/util/bigeasy';

// Define a named error family with stable error codes.
const StateError = interrupt.create('Example.StateError', {
  CLOSED: 'The operation cannot continue because the resource is closed.'
});

const error = StateError.create('CLOSED');
console.log({
  isError: error instanceof Error,
  code: error.code,
  message: error.message
});
