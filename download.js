import fs from 'fs';
import axios from 'axios';
import path from 'path';

/**
 * 從 IPFS 下載檔案
 * @param {string} ipfsHash - IPFS Hash 或 CID
 * @param {string} outputPath - 輸出檔案路徑
 * @param {string} gateway - IPFS 網關 URL
 * @returns {Promise<void>}
 */
async function downloadFromIPFS(ipfsHash, outputPath, gateway = 'https://ipfs.io') {
    try {
        // 清理 IPFS hash（移除可能的 ipfs:// 前綴）
        const cleanHash = ipfsHash.replace(/^ipfs:\/\//, '');
        
        const url = `${gateway}/ipfs/${cleanHash}`;
        console.log('📥 開始下載檔案...');
        console.log('IPFS Hash:', cleanHash);
        console.log('使用網關:', gateway);
        console.log('下載位址:', url);
        console.log('---');
        
        // 發送 GET 請求下載檔案
        const response = await axios({
            method: 'GET',
            url: url,
            responseType: 'stream',
            timeout: 60000, // 60秒逾時
        });
        
        // 取得檔案大小（如果可用）
        const contentLength = response.headers['content-length'];
        if (contentLength) {
            console.log('檔案大小:', (contentLength / 1024).toFixed(2), 'KB');
        }
        
        // 確保輸出目錄存在
        const outputDir = path.dirname(outputPath);
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        
        // 建立寫入串流
        const writer = fs.createWriteStream(outputPath);
        
        // 管道資料到檔案
        response.data.pipe(writer);
        
        return new Promise((resolve, reject) => {
            writer.on('finish', () => {
                console.log('✅ 下載完成！');
                console.log('儲存位置:', outputPath);
                resolve();
            });
            writer.on('error', (error) => {
                console.error('❌ 寫入檔案失敗:', error.message);
                reject(error);
            });
        });
        
    } catch (error) {
        if (error.code === 'ECONNABORTED') {
            console.error('❌ 下載逾時，請稍後重試或更換網關');
        } else if (error.response?.status === 404) {
            console.error('❌ 找不到檔案，請檢查 IPFS Hash 是否正確');
        } else {
            console.error('❌ 下載失敗:', error.message);
        }
        throw error;
    }
}

/**
 * 取得 IPFS 檔案的詮釋資料（不下載檔案）
 * @param {string} ipfsHash - IPFS Hash 或 CID
 * @param {string} gateway - IPFS 網關 URL
 * @returns {Promise<object>}
 */
async function getIPFSMetadata(ipfsHash, gateway = 'https://ipfs.io') {
    try {
        const cleanHash = ipfsHash.replace(/^ipfs:\/\//, '');
        const url = `${gateway}/ipfs/${cleanHash}`;
        
        const response = await axios.head(url, {
            timeout: 30000
        });
        
        return {
            contentType: response.headers['content-type'],
            contentLength: response.headers['content-length'],
            lastModified: response.headers['last-modified'],
        };
    } catch (error) {
        console.error('❌ 取得詮釋資料失敗:', error.message);
        throw error;
    }
}

// 主函數
async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('使用方法: node download.js <IPFS_Hash> [輸出檔案路徑] [網關]');
        console.log('');
        console.log('範例:');
        console.log('  node download.js QmXXXXXXXXX downloaded.txt');
        console.log('  node download.js QmXXXXXXXXX ./downloads/file.pdf https://gateway.pinata.cloud');
        console.log('');
        console.log('可用的公共網關:');
        console.log('  - https://ipfs.io (預設)');
        console.log('  - https://gateway.pinata.cloud');
        console.log('  - https://cloudflare-ipfs.com');
        console.log('  - https://dweb.link');
        process.exit(1);
    }
    
    const ipfsHash = args[0];
    const outputPath = args[1] || `./downloaded_${ipfsHash.substring(0, 8)}`;
    const gateway = args[2] || 'https://ipfs.io';
    
    try {
        // 先取得詮釋資料
        console.log('🔍 取得檔案資訊...');
        try {
            const metadata = await getIPFSMetadata(ipfsHash, gateway);
            console.log('檔案類型:', metadata.contentType || '未知');
            if (metadata.contentLength) {
                console.log('檔案大小:', (metadata.contentLength / 1024).toFixed(2), 'KB');
            }
            console.log('---');
        } catch (error) {
            console.log('⚠️  無法取得檔案詮釋資料，繼續嘗試下載...');
            console.log('---');
        }
        
        // 下載檔案
        await downloadFromIPFS(ipfsHash, outputPath, gateway);
        
    } catch (error) {
        process.exit(1);
    }
}

// 如果直接執行此檔案
if (import.meta.url === `file://${process.argv[1]}`) {
    main();
}

export { downloadFromIPFS, getIPFSMetadata };
