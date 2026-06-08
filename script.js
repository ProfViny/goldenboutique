document.addEventListener("DOMContentLoaded", function () {
    // ==========================================
    /* FUNÇÕES GERAIS */
    // ==========================================
    function formatBRL(value) {
        return Number(value || 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    function getProductFromStorage() {
        const savedProduct = localStorage.getItem("goldenBoutique_produtoSelecionado");
        if (savedProduct) return JSON.parse(savedProduct);

        return {
            name: "Vestido Tubinho Manga Longa",
            price: 299.90,
            image: "img/img2vestido.jpeg",
            finalPrice: 299.90,
            couponApplied: false
        };
    }

    function saveProduct(product) {
        localStorage.setItem("goldenBoutique_produtoSelecionado", JSON.stringify(product));
    }

    // ==========================================
    /* BOTÕES COMPRAR DA PÁGINA INICIAL */
    // ==========================================
    document.querySelectorAll(".buy-btn").forEach((button) => {
        button.addEventListener("click", () => {
            const product = {
                name: button.dataset.name,
                price: Number(button.dataset.price),
                image: button.dataset.image,
                finalPrice: Number(button.dataset.price),
                couponApplied: false
            };

            saveProduct(product);
            window.location.href = "produto.html";
        });
    });

    // ==========================================
    /* PÁGINA DE DETALHE DO PRODUTO + CUPOM */
    // ==========================================
    const detailName = document.getElementById("detail-name");
    const detailImage = document.getElementById("detail-image");
    const detailPrice = document.getElementById("detail-price");
    const detailInstallments = document.getElementById("detail-installments");
    const oldPrice = document.getElementById("old-price");
    const couponInput = document.getElementById("coupon-input");
    const couponMessage = document.getElementById("coupon-message");
    const applyCouponBtn = document.getElementById("apply-coupon-btn");
    const goPaymentBtn = document.getElementById("go-payment-btn");

    if (detailName && detailImage && detailPrice) {
        let product = getProductFromStorage();

        function renderProductDetail() {
            detailName.textContent = product.name;
            detailImage.src = product.image;
            detailImage.alt = product.name;
            detailPrice.textContent = formatBRL(product.finalPrice);
            detailInstallments.textContent = `ou 3x de ${formatBRL(product.finalPrice / 3)} sem juros`;

            if (product.couponApplied) {
                oldPrice.style.display = "block";
                oldPrice.textContent = formatBRL(product.price);
                couponMessage.innerHTML = "Cupom <strong>15OFF</strong> aplicado com sucesso! Desconto de 15% liberado.";
                couponMessage.style.color = "#2f3e32";
            }
        }

        renderProductDetail();

        applyCouponBtn.addEventListener("click", () => {
            const coupon = couponInput.value.trim().toUpperCase();

            if (coupon === "15OFF") {
                product.finalPrice = Number((product.price * 0.85).toFixed(2));
                product.couponApplied = true;
                saveProduct(product);
                renderProductDetail();
            } else {
                couponMessage.textContent = "Cupom inválido. Digite 15OFF para receber 15% de desconto.";
                couponMessage.style.color = "#b3261e";
            }
        });

        goPaymentBtn.addEventListener("click", () => {
            saveProduct(product);
            window.location.href = "pagamento.html";
        });
    }

    // ==========================================
    /* PÁGINA DE PAGAMENTO + CARTÃO INTERATIVO */
    // ==========================================
    const summaryName = document.getElementById("summary-name");
    const summaryPrice = document.getElementById("summary-price");
    const summaryImage = document.getElementById("summary-image");
    const cardName = document.getElementById("card-name");
    const cardNumber = document.getElementById("card-number");
    const cardValidity = document.getElementById("card-validity");
    const previewName = document.getElementById("preview-name");
    const previewNumber = document.getElementById("preview-number");
    const previewValidity = document.getElementById("preview-validity");
    const paymentForm = document.getElementById("payment-form");

    if (summaryName && summaryPrice && summaryImage) {
        const product = getProductFromStorage();
        summaryName.textContent = product.name;
        summaryPrice.textContent = formatBRL(product.finalPrice);
        summaryImage.src = product.image;
        summaryImage.alt = product.name;
    }

    if (cardName && cardNumber && cardValidity) {
        cardName.addEventListener("input", () => {
            previewName.textContent = cardName.value.trim().toUpperCase() || "SEU NOME";
        });

        cardNumber.addEventListener("input", () => {
            let value = cardNumber.value.replace(/\D/g, "").slice(0, 16);
            value = value.replace(/(\d{4})(?=\d)/g, "$1 ");
            cardNumber.value = value;
            previewNumber.textContent = value || "#### #### #### ####";
        });

        cardValidity.addEventListener("input", () => {
            let value = cardValidity.value.replace(/\D/g, "").slice(0, 4);
            if (value.length >= 3) value = value.slice(0, 2) + "/" + value.slice(2);
            cardValidity.value = value;
            previewValidity.textContent = value || "MM/AA";
        });
    }

    if (paymentForm) {
        paymentForm.addEventListener("submit", (event) => {
            event.preventDefault();
            window.location.href = "sucesso.html";
        });
    }

    // ==========================================
    /* ROLETA DO SITE ORIGINAL */
    // ==========================================
    const modal = document.getElementById("roulette-modal");
    const spinBtn = document.getElementById("spin-btn");
    const slotStrip = document.getElementById("slot-strip");
    const resultText = document.getElementById("roulette-result");
    const redeemBtn = document.getElementById("redeem-btn");
    const closeModal = document.querySelector(".close-modal");

    if (modal && spinBtn && slotStrip && resultText && redeemBtn && closeModal) {
        let premioGanho = "";
        const awards = ["10% OFF", "Frete Grátis", "Brinde", "15% OFF", "Cupom R$30", "Acessório"];
        const itemHeight = 62;
        const totalItems = awards.length;
        const loops = 5;

        let stripHTML = "";
        for (let i = 0; i < loops; i++) {
            awards.forEach(award => {
                stripHTML += `<div class="slot-item">${award}</div>`;
            });
        }
        slotStrip.innerHTML = stripHTML;

        document.addEventListener("mouseleave", function (e) {
            const jaJogou = localStorage.getItem("goldenBoutique_roletaJogada");
            if (e.clientY < 20 && modal.style.display !== "flex" && !jaJogou) {
                modal.style.display = "flex";
            }
        });

        closeModal.addEventListener("click", () => {
            modal.style.display = "none";
        });

        spinBtn.addEventListener("click", function () {
            spinBtn.disabled = true;
            resultText.innerText = "";
            const randomIndex = Math.floor(Math.random() * totalItems);
            const targetLoop = loops - 2;
            const finalPosition = ((targetLoop * totalItems) + randomIndex) * itemHeight;
            slotStrip.style.top = `-${finalPosition}px`;

            setTimeout(() => {
                premioGanho = awards[randomIndex];
                localStorage.setItem("goldenBoutique_roletaJogada", "true");
                resultText.innerHTML = `Parabéns! Você ganhou: <strong>${premioGanho}</strong> 🎉`;
                resultText.style.color = "#2f3e32";
                resultText.style.marginTop = "15px";
                redeemBtn.style.display = "block";
            }, 4000);
        });

        redeemBtn.addEventListener("click", () => {
            const mensagemText = `Olá Golden Boutique! Eu acabei de rodar o sorteador no site e ganhei o prêmio: ${premioGanho}. Gostaria de resgatá-lo! ✨`;
            const mensagemCodificada = encodeURIComponent(mensagemText);
            const whatsappURL = `https://api.whatsapp.com/send?phone=5511934138991&text=${mensagemCodificada}`;
            window.open(whatsappURL, "_blank");
            modal.style.display = "none";
        });
    }

    // ==========================================
    /* CARROSSEL DO SITE ORIGINAL */
    // ==========================================
    const slides = document.querySelectorAll(".carousel-slide");
    const prevBtn = document.getElementById("prev-banner-btn");
    const nextBtn = document.getElementById("next-banner-btn");

    if (slides.length && prevBtn && nextBtn) {
        let currentSlideIndex = 0;
        let carouselTimer;

        function showSlide(index) {
            slides.forEach(slide => slide.classList.remove("active"));
            if (index >= slides.length) currentSlideIndex = 0;
            else if (index < 0) currentSlideIndex = slides.length - 1;
            else currentSlideIndex = index;
            slides[currentSlideIndex].classList.add("active");
        }

        function nextSlide() {
            showSlide(currentSlideIndex + 1);
        }

        function resetCarouselTimer() {
            clearInterval(carouselTimer);
            carouselTimer = setInterval(nextSlide, 5000);
        }

        nextBtn.addEventListener("click", () => {
            nextSlide();
            resetCarouselTimer();
        });

        prevBtn.addEventListener("click", () => {
            showSlide(currentSlideIndex - 1);
            resetCarouselTimer();
        });

        resetCarouselTimer();
    }
});
