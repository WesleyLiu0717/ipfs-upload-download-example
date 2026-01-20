# IPFS 檔案上傳和下載範例

這是一個使用 Node.js 實作的 IPFS 檔案上傳和下載的完整範例專案，無需自己架設 IPFS 節點。

## 功能特性

- ✅ 上傳檔案到 IPFS（使用 Pinata v3 API）
- ✅ 從 IPFS 下載檔案
- ✅ 使用公共 IPFS 網關，無需架設節點
- ✅ JWT Token 認證，簡單安全
- ✅ 完整的錯誤處理

## 安裝相依套件

```bash
npm install
```

## 配置

### 取得 Pinata JWT Token

1. 前往 [https://pinata.cloud/](https://pinata.cloud/) 註冊免費帳號
2. 在 API Keys 頁面建立新的 JWT Token
3. ⚠️ 立即複製顯示的 Token（只顯示一次！）
4. 複製環境變數範例檔案：

```bash
cp env.example .env
```

5. 在 `.env` 檔案中填入你的 JWT Token：

```env
PINATA_JWT=your_pinata_jwt_token
```

📖 詳細配置步驟請參考：[Pinata配置指南.md](./Pinata配置指南.md)

## 使用方法

### 上傳檔案

```bash
node upload.js ./test.txt
```

上傳成功後會返回 IPFS CID，可以用這個 CID 來下載檔案。

### 下載檔案

基本用法：

```bash
node download.js QmXXXXXXXXXXXXXXXXX
```

指定輸出檔案名稱：

```bash
node download.js QmXXXXXXXXXXXXXXXXX ./downloaded.txt
```

使用不同的網關：

```bash
node download.js QmXXXXXXXXXXXXXXXXX ./file.pdf https://gateway.pinata.cloud
```

### 可用的公共 IPFS 網關

- `https://ipfs.io`（預設）
- `https://gateway.pinata.cloud`
- `https://cloudflare-ipfs.com`
- `https://dweb.link`

## 程式碼範例

### 在程式碼中使用

```javascript
import { uploadToPinata, downloadFromIPFS } from './index.js';

// 上傳檔案
const result = await uploadToPinata('./myfile.txt');
console.log('IPFS CID:', result.cid);

// 下載檔案
await downloadFromIPFS(result.cid, './downloaded.txt');
```

## 專案結構

```
.
├── package.json          # 專案相依套件配置
├── env.example           # 環境變數範例
├── .env                  # 環境變數配置（需要自己建立）
├── index.js              # 主入口檔案
├── upload.js             # 上傳功能
├── download.js           # 下載功能
├── example.js            # 完整使用範例
└── README.md             # 專案說明
```

## 注意事項

1. **免費額度**：Pinata 提供免費額度，適合個人和小型專案使用
2. **檔案持久性**：使用 Pinata 上傳的檔案會被「固定」（pinned），確保檔案不會被垃圾回收
3. **網關速度**：不同的 IPFS 網關速度可能不同，如果下載慢可以嘗試更換網關
4. **逾時設定**：下載大檔案時可能需要較長時間，程式碼中已設定 60 秒逾時
5. **隱私性**：IPFS 是公開的分散式網路，上傳的檔案任何人都可以透過 CID 存取

## 常見問題

### Q: 為什麼選擇不架設節點？

A: 架設 IPFS 節點需要：
- 持續執行的伺服器
- 儲存空間
- 網路頻寬
- 維護和管理

使用 Pinata 公共服務可以快速開始，無需維護成本。

### Q: 我上傳到 Pinata 的檔案，別人能用 ipfs.io 下載嗎？

A: **可以！** 一旦檔案上傳到 IPFS 網路，任何人都可以透過任何網關存取：

```bash
# 這些都可以存取同一個檔案
https://ipfs.io/ipfs/QmXXX
https://cloudflare-ipfs.com/ipfs/QmXXX
https://gateway.pinata.cloud/ipfs/QmXXX
```

### Q: 下載速度慢怎麼辦？

A: 嘗試以下方法：
1. 更換不同的公共網關
2. 檔案剛上傳可能需要一些時間在網路中傳播
3. 某些網關在特定地區可能更快

### Q: 有沒有完全免費且不需要註冊的方案？

A: 很遺憾沒有。要上傳檔案到 IPFS 必須：
- 使用 Pinning 服務（需要註冊，但有免費額度）
- 或執行自己的節點（不需要註冊，但需要伺服器）