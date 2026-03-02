document.addEventListener("DOMContentLoaded", function () {
    
    // Récupération des éléments DOM
    const input = document.getElementById("text");
    const generateButton = document.getElementById("generate");
    const resultSection = document.getElementById("result");
    const qrcodecanvas = document.getElementById("qrcode");
    const downloadLink = document.getElementById("download");
    const charCounter = document.getElementById("char-counter");
    const errorMessage = document.getElementById("error-message");
    const errorText = document.getElementById("error-text");
    const resetButton = document.getElementById("reset");
    
    // Constantes de configuration
    const MAX_LENGTH = 2000;
    const WARNING_THRESHOLD = 1500;
    const MIN_LENGTH = 3;
    const LONG_TEXT_WARNING = 1000;

    // Fonction de réinitialisation de l'application
    function resetApp() {
        input.value = "";
        charCounter.textContent = "0 / 2000 caractères";
        charCounter.classList.remove("warning", "error");
        input.classList.remove("error");
        resultSection.classList.remove("active");
        downloadLink.style.display = "none";
        hideError();
        input.focus();
    }

    // Mise à jour du compteur en temps réel
    input.addEventListener("input", function() {
        const length = input.value.length;
        charCounter.textContent = `${length} / ${MAX_LENGTH} caractères`;
        charCounter.classList.remove("warning", "error");
        input.classList.remove("error");
        
        if (length >= MAX_LENGTH) {
            charCounter.classList.add("error");
        } else if (length >= WARNING_THRESHOLD) {
            charCounter.classList.add("warning");
        }
        
        if (length > 0) {
            hideError();
        }
    });

    // Affichage d'un message d'erreur
    function showError(message) {
        errorText.textContent = message;
        errorMessage.classList.add("show");
        input.classList.add("error");
        setTimeout(() => {
            input.classList.remove("error");
        }, 400);
    }
    
    // Masquer le message d'erreur
    function hideError() {
        errorMessage.classList.remove("show");
    }

    // Génération du QR Code
    generateButton.addEventListener("click", function () {
        
        // Validation du type
        if (typeof input.value !== "string") {
            showError("Erreur : champ de texte invalide");
            return;
        }

        const text = input.value.trim();

        // Validation champ vide
        if (!text) {
            showError("Veuillez entrer un texte ou un lien pour générer un QR Code");
            return;
        }
        
        // Validation longueur minimale
        if (text.length < MIN_LENGTH) {
            showError(`Le texte doit contenir au moins ${MIN_LENGTH} caractères`);
            return;
        }
        
        // Avertissement pour texte long
        if (text.length > LONG_TEXT_WARNING) {
            const confirmation = confirm(
                `⚠️ Votre texte contient ${text.length} caractères.\n\n` +
                "Les QR codes très denses peuvent être difficiles à scanner.\n\n" +
                "Voulez-vous continuer ?"
            );
            if (!confirmation) {
                return;
            }
        }
        
        hideError();
        generateButton.disabled = true;
        generateButton.textContent = "Génération en cours...";

        // Appel à QRCode.js
        QRCode.toCanvas(qrcodecanvas, text, { 
            width: 400,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        }, function (error) {
            generateButton.disabled = false;
            generateButton.textContent = "Générer le QR Code";
            
            // Gestion d'erreur
            if (error) {
                console.error(error);
                showError("Impossible de générer le QR Code");
                return;
            }

            // Affichage du résultat
            resultSection.classList.add("active");
            const imageDataURL = qrcodecanvas.toDataURL("image/png");
            downloadLink.href = imageDataURL;
            downloadLink.download = "qrcode.png";
            downloadLink.style.display = "inline";
            
            // Scroll vers le résultat
            setTimeout(() => {
                resultSection.scrollIntoView({ 
                    behavior: "smooth", 
                    block: "nearest" 
                });
            }, 100);
        });
    });

    // Événement du bouton de réinitialisation
    resetButton.addEventListener("click", function() {
        resetApp();
    });
    
    // Génération avec la touche Entrée
    input.addEventListener("keypress", function(event) {
        if (event.key === "Enter" && !generateButton.disabled) {
            generateButton.click();
        }
    });
    
    // Focus automatique sur l'input
    input.focus();
});