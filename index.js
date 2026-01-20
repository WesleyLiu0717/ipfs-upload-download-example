import { uploadToPinata } from './upload.js';
import { downloadFromIPFS, getIPFSMetadata } from './download.js';

/**
 * IPFS 檔案操作範例
 */

async function example() {
    console.log('=== IPFS 檔案上傳和下載範例 ===\n');
    
    console.log('這是一個完整的 IPFS 檔案操作範例專案');
    console.log('');
    console.log('📤 上傳檔案:');
    console.log('  node upload.js <檔案路徑>');
    console.log('');
    console.log('📥 下載檔案:');
    console.log('  node download.js <IPFS_Hash> [輸出路徑] [網關]');
    console.log('');
    console.log('⚙️  配置步驟:');
    console.log('  1. 複製 env.example 為 .env');
    console.log('  2. 到 https://pinata.cloud/ 註冊並取得 JWT Token');
    console.log('  3. 將 Token 填入 .env 檔案');
    console.log('');
    console.log('📚 使用範例:');
    console.log('  # 上傳檔案');
    console.log('  node upload.js ./test.txt');
    console.log('');
    console.log('  # 下載檔案');
    console.log('  node download.js QmXXXXXXXX ./downloaded.txt');
}

// 匯出所有功能
export {
    uploadToPinata,
    downloadFromIPFS,
    getIPFSMetadata
};

// 如果直接執行此檔案，顯示說明資訊
if (import.meta.url === `file://${process.argv[1]}`) {
    example();
}
