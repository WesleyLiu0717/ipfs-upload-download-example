import fs from 'fs';
import FormData from 'form-data';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

/**
 * 使用 Pinata v3 API 上傳檔案到 IPFS
 * 使用 JWT token 認證
 * @param {string} filePath - 要上傳的檔案路徑
 * @returns {Promise<object>} - 返回包含 IPFS CID 的物件
 */
async function uploadToPinata(filePath) {
    try {
        const url = 'https://uploads.pinata.cloud/v3/files';
        
        // 建立表單資料
        const formData = new FormData();
        const fileStream = fs.createReadStream(filePath);
        const fileName = filePath.split('/').pop();
        formData.append('file', fileStream, fileName);
        
        // 上傳到公共 IPFS 網路
        formData.append('network', 'public');
        
        // 發送請求
        const response = await axios.post(url, formData, {
            maxBodyLength: Infinity,
            headers: {
                'Authorization': `Bearer ${process.env.PINATA_JWT}`,
                ...formData.getHeaders()
            }
        });
        
        const cid = response.data.data.cid;
        const fileSize = response.data.data.size;
        const name = response.data.data.name;
        
        console.log('✅ 上傳成功！');
        console.log('IPFS CID:', cid);
        console.log('檔案名稱:', name);
        console.log('檔案大小:', fileSize, 'bytes');
        console.log('存取連結:', `https://gateway.pinata.cloud/ipfs/${cid}`);
        console.log('或使用公共網關:', `https://ipfs.io/ipfs/${cid}`);
        
        return {
            cid: cid,
            name: name,
            size: fileSize,
            url: `https://gateway.pinata.cloud/ipfs/${cid}`,
            publicUrl: `https://ipfs.io/ipfs/${cid}`
        };
    } catch (error) {
        console.error('❌ 上傳失敗:', error.response?.data || error.message);
        throw error;
    }
}

// 主函數
async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('使用方法: node upload.js <檔案路徑>');
        console.log('範例: node upload.js ./test.txt');
        process.exit(1);
    }
    
    const filePath = args[0];
    
    // 檢查檔案是否存在
    if (!fs.existsSync(filePath)) {
        console.error('❌ 檔案不存在:', filePath);
        process.exit(1);
    }
    
    // 檢查是否配置了 Pinata JWT Token
    if (!process.env.PINATA_JWT) {
        console.error('❌ 請先在 .env 檔案中配置 Pinata JWT Token');
        console.error('');
        console.error('設定方式:');
        console.error('  PINATA_JWT=your_jwt_token');
        console.error('');
        console.error('請複製 env.example 為 .env 並填入你的 JWT Token');
        console.error('詳細步驟請參考 Pinata配置指南.md');
        process.exit(1);
    }
    
    console.log('📤 開始上傳檔案:', filePath);
    console.log('---');
    
    try {
        await uploadToPinata(filePath);
    } catch (error) {
        process.exit(1);
    }
}

// 如果直接執行此檔案
if (import.meta.url === `file://${process.argv[1]}`) {
    main();
}

export { uploadToPinata };
