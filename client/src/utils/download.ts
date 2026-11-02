/** Kích hoạt trình duyệt tải một Blob về máy với tên file cho trước. */
export const saveBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Hoãn thu hồi URL để trình duyệt kịp bắt đầu tải
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
