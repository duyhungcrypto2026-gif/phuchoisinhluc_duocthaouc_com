/** Đoạn mã chủ trang dán vào Google Apps Script. Mã chạy bằng tài khoản của họ, chỉ đọc và ghi trong đúng một thư mục. */
export const driveScript = (folderId: string, secret: string) => `// Kho ảnh bài viết. Không chia sẻ đoạn mã này vì có khoá bí mật bên trong.
const FOLDER_ID = ${JSON.stringify(folderId)};
const SECRET = ${JSON.stringify(secret)};
const ALLOWED = /^https:\\/\\/(images\\.pexels\\.com|pixabay\\.com|cdn\\.pixabay\\.com)\\//;
const LEDGER = 'nguon-anh.csv';

function doPost(event) {
  let answer;
  try {
    const request = JSON.parse(event.postData.contents);
    if (request.secret !== SECRET) throw new Error('secret');
    if (request.action === 'check') answer = { folder: DriveApp.getFolderById(FOLDER_ID).getName() };
    else if (request.action === 'save') answer = save(request);
    else if (request.action === 'read') answer = read(request.id);
    else throw new Error('action');
  } catch (error) {
    answer = { error: String((error && error.message) || error) };
  }
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON);
}

function save(request) {
  // Chờ lượt trước xong, để không tạo hai thư mục trùng tên.
  const lock = LockService.getScriptLock();
  lock.waitLock(60000);
  try {
    const home = childFolder(DriveApp.getFolderById(FOLDER_ID), request.folder);
    const images = download(request.files.map(function (file) { return file.url; }));
    const previews = download(request.files.map(function (file) { return file.previewUrl; }));
    const files = request.files.map(function (file, index) {
      const blob = file.data ? Utilities.newBlob(Utilities.base64Decode(file.data), file.type) : images[index];
      if (!blob) return null;
      const folder = childFolder(home, file.path);
      const existing = folder.getFilesByName(file.name);
      const saved = existing.hasNext() ? existing.next() : folder.createFile(blob.setName(file.name));
      const preview = previews[index];
      return { id: saved.getId(), preview: preview ? Utilities.base64Encode(preview.getBytes()) : null };
    });
    if (request.ledger) {
      const ledgers = home.getFilesByName(LEDGER);
      if (ledgers.hasNext()) ledgers.next().setContent(request.ledger);
      else home.createFile(LEDGER, request.ledger, 'text/csv');
    }
    return { files: files };
  } finally {
    lock.releaseLock();
  }
}

function read(id) {
  const file = DriveApp.getFileById(id);
  if (!isInside(file, 3)) throw new Error('outside');
  return { data: Utilities.base64Encode(file.getBlob().getBytes()) };
}

function isInside(item, depth) {
  const parents = item.getParents();
  while (parents.hasNext()) {
    const parent = parents.next();
    if (parent.getId() === FOLDER_ID || (depth > 1 && isInside(parent, depth - 1))) return true;
  }
  return false;
}

function childFolder(parent, name) {
  const found = parent.getFoldersByName(name);
  return found.hasNext() ? found.next() : parent.createFolder(name);
}

function download(urls) {
  const wanted = urls.filter(function (url) { return url && ALLOWED.test(url); });
  const responses = UrlFetchApp.fetchAll(wanted.map(function (url) { return { url: url, muteHttpExceptions: true }; }));
  return urls.map(function (url) {
    const response = responses[wanted.indexOf(url)];
    return response && response.getResponseCode() === 200 ? response.getBlob() : null;
  });
}
`;
