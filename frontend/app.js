async function uploadFile() {
    const fileInput = document.getElementById('fileInput');
    const status = document.getElementById('uploadStatus');
    if (fileInput.files.length === 0) return alert("Selecciona un archivo");

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    status.innerText = "Subiendo...";
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await res.json();
    
    if (res.ok) {
        status.innerHTML = `✅ Archivo subido. Hash: <code>${data.fileHash}</code>`;
        document.getElementById('fileHash').value = data.fileHash; // Autocompletar
    } else {
        status.innerText = "Error: " + data.message;
    }
}

async function requestKey() {
    const txHash = document.getElementById('txHash').value;
    const fileHash = document.getElementById('fileHash').value;
    const amount = document.getElementById('amount').value;
    const status = document.getElementById('status');

    if (!txHash || !fileHash) return status.innerText = "Completa los hashes.";

    status.innerText = "Validando pago y recuperando clave...";

    try {
        const response = await fetch(`/api/get-key/${txHash}?fileHash=${fileHash}&amount=${amount}`);
        const data = await response.json();

        if (response.ok && data.status === 'success') {
            status.innerHTML = `<strong>¡Pago confirmado!</strong><br>Tu clave: <code>${data.key}</code>`;
        } else {
            status.innerText = `Error: ${data.message}`;
        }
    } catch (error) {
        status.innerText = "Error de conexión.";
    }
}
