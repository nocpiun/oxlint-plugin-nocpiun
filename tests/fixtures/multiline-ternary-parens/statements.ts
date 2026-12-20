export function run() {
  ready
  ? accept()
  : reject();

  initialize();
  /* cache */ enabled
  ? accept()
  : reject();

  (
    ready
    ? accept()
    : reject()
  );
}

ready
? accept()
: reject();
