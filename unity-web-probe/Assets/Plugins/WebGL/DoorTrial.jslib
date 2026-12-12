mergeInto(LibraryManager.library, {
  ReportDoorState: function (state) {
    document.body.dataset.wasmBytes = HEAPU8.byteLength;
    window.reportDoorState(state);
  }
});
