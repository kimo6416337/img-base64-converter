// script.js

document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const resultSection = document.getElementById('resultSection');
    const imagePreview = document.getElementById('imagePreview');
    const base64Output = document.getElementById('base64Output');
    const fileNameDisplay = document.getElementById('fileName');
    const fileSizeDisplay = document.getElementById('fileSize');
    const imageDimensions = document.getElementById('imageDimensions');
    const errorMessage = document.getElementById('errorMessage');

    // 按鈕元素
    const clearBtn = document.getElementById('clearBtn');
    const copyStringBtn = document.getElementById('copyStringBtn');
    const copyTagBtn = document.getElementById('copyTagBtn');

    // 綁定點擊上傳
    dropZone.addEventListener('click', () => fileInput.click());

    // 綁定按鈕事件
    if(clearBtn) clearBtn.addEventListener('click', clearAll);
    if(copyStringBtn) copyStringBtn.addEventListener('click', copyToClipboard);
    if(copyTagBtn) copyTagBtn.addEventListener('click', copyAsImgTag);

    // 處理拖放事件
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });

    function highlight() {
        dropZone.classList.add('border-indigo-500', 'bg-indigo-50');
    }

    function unhighlight() {
        dropZone.classList.remove('border-indigo-500', 'bg-indigo-50');
    }

    dropZone.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }

    fileInput.addEventListener('change', function() {
        handleFiles(this.files);
    });

    function handleFiles(files) {
        if (files.length > 0) {
            const file = files[0];
            validateAndProcess(file);
        }
    }

    function validateAndProcess(file) {
        errorMessage.classList.add('hidden');
        
        // 檢查是否為圖片
        if (!file.type.startsWith('image/')) {
            showError('請上傳有效的圖片檔案 (JPG, PNG, GIF, SVG等)');
            return;
        }

        // 處理檔案
        processFile(file);
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorMessage.classList.remove('hidden');
    }

    function formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    function processFile(file) {
        const reader = new FileReader();

        reader.onload = function(e) {
            const base64String = e.target.result;
            
            // 更新 UI
            imagePreview.src = base64String;
            base64Output.value = base64String;
            fileNameDisplay.textContent = file.name;
            fileSizeDisplay.textContent = formatBytes(file.size);
            
            // 取得圖片尺寸
            const img = new Image();
            img.onload = function() {
                imageDimensions.textContent = `${this.width} x ${this.height} px`;
            };
            img.src = base64String;

            // 顯示結果區域
            resultSection.classList.remove('hidden');
            
            // 滾動至結果
            setTimeout(() => {
                resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        };

        reader.onerror = function() {
            showError('讀取檔案時發生錯誤');
        };

        reader.readAsDataURL(file);
    }

    function copyToClipboard() {
        const text = base64Output.value;
        if (!text) return;
        
        base64Output.select();
        try {
            document.execCommand('copy');
            showToast('已複製 Base64 字串！');
        } catch (err) {
            showError('無法複製，請手動選取複製 (Ctrl+C)');
        }
        window.getSelection().removeAllRanges();
    }

    function copyAsImgTag() {
        const text = base64Output.value;
        if (!text) return;
        
        const imgTag = `<img src="${text}" alt="Base64 Image" />`;
        
        const tempInput = document.createElement("textarea");
        tempInput.value = imgTag;
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
            document.execCommand('copy');
            showToast('已複製 <img> 標籤！');
        } catch (err) {
            showError('複製失敗');
        }
        document.body.removeChild(tempInput);
    }

    function clearAll() {
        fileInput.value = '';
        base64Output.value = '';
        imagePreview.src = '';
        resultSection.classList.add('hidden');
        errorMessage.classList.add('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function showToast(message) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        
        toastMessage.textContent = message;
        toast.classList.remove('translate-y-20', 'opacity-0');
        
        setTimeout(() => {
            toast.classList.add('translate-y-20', 'opacity-0');
        }, 3000);
    }
});