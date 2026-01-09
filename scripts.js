const menu = document.getElementById('menu');
const cartBtn = document.getElementById('cart-btn');
const cartCount = document.getElementById('cart-count');
const carModal = document.getElementById('cart-modal');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const address = document.getElementById('address');
const addressWarn = document.getElementById('address-warn');
const checkoutModalBtn = document.getElementById('checkout-btn');
const closeModalBtn = document.getElementById('close-modal');

let cart = [];

// Abrir o modal do carrinho ao clicar no botão
cartBtn.addEventListener('click', () => {
    updateCart();
    carModal.style.display = 'flex';
    
});

// Fechar o modal do carrinho ao clicar no botão de fechar
carModal.addEventListener('click', (event) => {
    if (event.target === carModal) {
        carModal.style.display = 'none';
    }
    
});
closeModalBtn.addEventListener('click', () => {
    carModal.style.display = 'none';
});

// Função para atualizar o total do carrinho
menu.addEventListener('click', (event) => {
    let parentButton = event.target.closest('.add-to-cart-btn');

    if (parentButton) {
        const Name = parentButton.getAttribute('data-name');
        const Price = parseFloat(parentButton.getAttribute('data-price'));
        addToCart(Name, Price);  
    }
   
});

// Função adicionar itens ao carrinho
function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
         name,
         price,
         quantity: 1 
        });
    }
    updateCart();
}

// Função para atualizar o carrinho
function updateCart() {
    cartItems.innerHTML = '';
    let total = 0;
    cart.forEach(item => {
        const cartItemElenement = document.createElement('div');
        cartItemElenement.classList.add('flex', 'justify-between', 'flex-col', 'mb-4');
        cartItemElenement.innerHTML = `
        <div class="flex justify-between items-center mb-2">
            <div >
                <p class="font-midium">${item.name}</p>
                <p>Qtd: ${item.quantity}</p>
                <p class="font-midium">${item.price.toFixed(2)}</p>
            </div>
            <div>
                <button class="remove-from-cart-btn bg-red-500 text-white px-2 py-1 rounded" data-name="${item.name}">
                    Remove
                </button>
            </div>
        </div>
        
        `;
        cartItems.appendChild(cartItemElenement);
        total += item.price * item.quantity;
    });
    cartTotal.textContent = total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    cartCount.innerText = cart.length;
}

// Função para remover itens do carrinho
cartItems.addEventListener('click', (event) => {
    if(event.target.classList.contains('remove-from-cart-btn')) {
        const name = event.target.getAttribute('data-name');
        removeItemCart(name)
    }
});
function removeItemCart(name) {
    const itemIndex = cart.findIndex(item => item.name === name);
    if (itemIndex !== -1) {
        const item = cart[itemIndex];
        if (item.quantity > 1) {
            item.quantity -= 1;
        } else {
            cart.splice(itemIndex, 1);
        }
        updateCart();
    }  
}

// endereço obrigatório no checkout
address.addEventListener('input', (event) => {
    let inputValue = event.target.value;

    if (inputValue !== "") {
        address.classList.remove('border-red-500');
        addressWarn.classList.add('hidden');     
 
    }
});
checkoutModalBtn.addEventListener('click', () => {
    const isOpen = checkOperatingHours();

    if (!isOpen) {
        Toastify(
            {
                text:"Ops! No momento estamos fechados. Volte mais tarde.",
                duration: 5000,
                close: true,
                gravity: "top",
                position: "right",
                stopOnFocus: true,
                style: {
                    background: "linear-gradient(to right, #ff5f6d, #ffc371)",
                }
            }
        ).showToast();
        return;
    }

    if (cart.length === 0) return;
    if (address.value === ''  ){
        addressWarn.classList.remove('hidden'); 
        address.classList.add('border-red-500');
        return;
    }

    // finalizar pedido api whatsapp
    const cartItem = cart.map((item) => {
        return(
            `
            ${item.name} Quantidade: ${item.quantity} - Preço: ${item.price.toFixed(2)}
            `
        )
            
    }).join('');
    const message = `Ola, gostaria de fazer o pedido:\n${cartItem}\nTotal: ${cartTotal.textContent}\nEndereço: ${address.value}`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappLink = `https://api.whatsapp.com/send?phone=5511912477928&text=${encodedMessage}`;
    window.open(whatsappLink, '_blank');

    cart = [];
    updateCart();
    
});

// verificação do horario de funcionamento
function checkOperatingHours() {
    const now = new Date();
    const day = now.getDay();
    const hour = now.getHours();
    
    return hour >= 18 && hour < 22;
}

const spanItem = document.getElementById('date-span');
const isOpen = checkOperatingHours();
if (isOpen) {
    spanItem.classList.remove('bg-red-500');
    spanItem.classList.add('bg-green-600');
} else {
    spanItem.classList.remove('bg-green-600');
    spanItem.classList.add('bg-red-500');
}
    