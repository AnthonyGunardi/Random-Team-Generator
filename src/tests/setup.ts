import '@testing-library/jest-dom';


// Polyfill ArrayBuffer for File/Blob in jsdom if missing
if (!File.prototype.arrayBuffer) {
  File.prototype.arrayBuffer = async function () {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.readAsArrayBuffer(this);
    });
  };
}
