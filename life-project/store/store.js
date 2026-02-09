// ========================
// LIFE M STORE - PAYPAL
// ========================

let cart = [];

// ========================
// تصفية العناصر
// ========================
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function () {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        filterItems(this.dataset.category);
    });
});

function filterItems(category) {
    document.querySelectorAll('.item-card').forEach(item => {
        item.style.display =
            category === 'all' || item.dataset.category === category
                ? 'block'
                : 'none';
    });
}

// ========================
// إضافة للسلة
// ========================
document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', function () {
        const card = this.closest('.item-card');

        addToCart({
            id: card.dataset.id,
            name: card.querySelector('h3').textContent,
            price: parseInt(card.querySelector('.item-price span').textContent.replace(/,/g, '')),
            image: card.querySelector('.item-image').style.backgroundImage,
            quantity: 1
        });
    });
});

function addToCart(item) {
    const existing = cart.find(i => i.id === item.id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push(item);
    }

    updateCartUI();
    showAlert(`تمت إضافة "${item.name}" إلى السلة`);
}

// ========================
// تحديث السلة
// ========================
function updateCartUI() {
    const container = document.querySelector('.cart-items');
    const count = document.querySelector('.cart-count');
    const totalEl = document.querySelector('.cart-total span');

    count.textContent = cart.reduce((s, i) => s + i.quantity, 0);

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <p>سلة المشتريات فارغة</p>
            </div>`;
        totalEl.textContent = '0';
        return;
    }

    container.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;

        const el = document.createElement('div');
        el.className = 'cart-item';
        el.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-image" style="${item.image}"></div>
                <div>
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">${item.price.toLocaleString()} $</div>
                </div>
            </div>
            <div>
                <span>${item.quantity}x</span>
                <span class="remove-item" data-id="${item.id}">🗑</span>
            </div>
        `;
        container.appendChild(el);
    });

    totalEl.textContent = total.toLocaleString();

    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.onclick = () => removeFromCart(btn.dataset.id);
    });
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    updateCartUI();
    showAlert('تم حذف العنصر');
}

// ========================
// PAYPAL PAYMENT
// ========================
paypal.Buttons({
    createOrder: function (data, actions) {
        if (cart.length === 0) {
            showAlert('السلة فارغة', 'error');
            return;
        }

        const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

        return actions.order.create({
            purchase_units: [{
                amount: {
                    value: total.toFixed(2)
                },
                description: 'LIFE M Store Purchase'
            }]
        });
    },

   onApprove: function (data, actions) {
    return actions.order.capture().then(function (details) {

        const buyerName = details.payer.name.given_name + ' ' + details.payer.name.surname;
        const buyerEmail = details.payer.email_address;
        const orderId = details.id;

        let itemsText = '';
        let total = 0;

        cart.forEach(item => {
            itemsText += `• ${item.name} × ${item.quantity} = ${item.price * item.quantity}$\n`;
            total += item.price * item.quantity;
        });

        // 🔗 إرسال إلى Discord
        sendToDiscord({
            buyer: buyerName,
            email: buyerEmail,
            orderId: orderId,
            items: itemsText,
            total: total
        });

        // تفريغ السلة
        cart = [];
        updateCartUI();

        showAlert(`تم الدفع بنجاح، شكراً ${buyerName}`, 'success');
    });
},


    onError: function (err) {
        console.error(err);
        showAlert('حدث خطأ أثناء الدفع', 'error');
    }

}).render('#paypal-button-container');

// ========================
// ALERT SYSTEM
// ========================
function showAlert(message, type = 'success') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    document.body.appendChild(alert);

    setTimeout(() => {
        alert.remove();
    }, 3000);
}

// ========================
updateCartUI();



function sendToDiscord(order) {
    const webhookURL = "https://discord.com/api/webhooks/1450898453755465848/PGxqc4fkGZ2Y-pH2UvBlMWQVJjKAwCbIirDESAiVohISykbLIC4peQ_ZFU2SFi_kUL1k";

    const payload = {
        username: "LIFE M Store",
        embeds: [{
            title: "🛒 عملية شراء جديدة",
            color: 16744192,
            fields: [
                { name: "👤 المشتري", value: order.buyer, inline: true },
                { name: "📧 الإيميل", value: order.email, inline: true },
                { name: "🆔 رقم الطلب", value: order.orderId, inline: false },
                { name: "📦 المنتجات", value: order.items, inline: false },
                { name: "💰 المجموع", value: order.total + "$", inline: true }
            ],
            footer: {
                text: "LIFE M Roleplay Store"
            },
            timestamp: new Date()
        }]
    };

    fetch(webhookURL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
}
