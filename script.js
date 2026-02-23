// ============================================
// ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
// ============================================

// Создаем карту и сразу ставим её в центр Земли (координаты [0, 0], зум 2)
const map = L.map('map').setView([0, 0], 2);

// Добавляем на карту тайлы (плитки) от OpenStreetMap - это бесплатно
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

// Переменная для маркера (точки на карте)
// Сначала она пустая, потому что мы еще ничего не искали
let marker;

// Получаем кнопку со страницы по её ID
const button = document.getElementById('show-btn');

// ============================================
// ОСНОВНАЯ ФУНКЦИЯ - запускается при клике на кнопку
// ============================================
button.addEventListener('click', async function() {
    // 1. Получаем значения из полей ввода
    const birthday = document.getElementById('birthday-input').value;
    const city = document.getElementById('city-input').value;
    
    // 2. Проверяем, заполнены ли поля
    if (!birthday || !city) {
        alert('Пожалуйста, заполните оба поля!');
        return; // останавливаем выполнение функции
    }
    
    try {
        // ============================================
        // ЧАСТЬ 1: ПОИСК ГОРОДА И ПОЛУЧЕНИЕ КООРДИНАТ
        // ============================================
        
        // Показываем сообщение, что ищем город
        document.getElementById('result').innerHTML = '<p>🔍 Ищем город...</p>';
        
        // Отправляем запрос к сервису Nominatim (он бесплатный)
        // encodeURIComponent - превращает русские буквы в безопасный формат для интернета
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`
        );
        
        // Превращаем ответ из JSON в JavaScript-объект
        const cities = await response.json();
        
        // Проверяем, нашелся ли город
        if (cities.length === 0) {
            alert('Город не найден. Проверьте название.');
            return;
        }
        
        // Берем первый найденный город (самый подходящий)
        const cityInfo = cities[0];
        
        // Получаем координаты (широту и долготу)
        const lat = parseFloat(cityInfo.lat);  // широта
        const lon = parseFloat(cityInfo.lon);  // долгота
        const cityName = cityInfo.display_name; // полное название города
        
        // ============================================
        // ЧАСТЬ 2: ОТОБРАЖЕНИЕ НА КАРТЕ
        // ============================================
        
        // Если маркер уже был, удаляем его
        if (marker) {
            marker.remove();
        }
        
        // Создаем новый маркер и ставим на найденные координаты
        marker = L.marker([lat, lon]).addTo(map);
        
        // Добавляем всплывающую подсказку с названием города
        marker.bindPopup(cityName).openPopup();
        
        // Перемещаем карту к найденному городу (зум 10 - это уровень города)
        map.setView([lat, lon], 10);
        
        // ============================================
        // ЧАСТЬ 3: РАСЧЕТ ВРЕМЕНИ ДО ДНЯ РОЖДЕНИЯ
        // ============================================
        
        // Получаем часовой пояс города из ответа
        // Если пояса нет, используем UTC (всемирное время)
        const timezone = cityInfo.timezone || 'UTC';
        
        // Создаем дату рождения из введенных данных
        // Добавляем 'T00:00:00' чтобы установить время на полночь
        const birthDate = new Date(birthday + 'T00:00:00');
        
        // Получаем текущую дату и время
        const now = new Date();
        
        // Определяем год следующего дня рождения
        let nextBirthYear = now.getFullYear(); // текущий год
        
        // Создаем дату следующего дня рождения в текущем году
        let nextBirthday = new Date(nextBirthYear, birthDate.getMonth(), birthDate.getDate());
        
        // Если день рождения в этом году уже прошел, берем следующий год
        if (nextBirthday < now) {
            nextBirthYear++;
            nextBirthday = new Date(nextBirthYear, birthDate.getMonth(), birthDate.getDate());
        }
        
        // Вычисляем разницу в миллисекундах
        const diffMs = nextBirthday - now;
        
        // Переводим миллисекунды в дни, часы, минуты, секунды
        // 1 секунда = 1000 миллисекунд
        const diffSeconds = Math.floor(diffMs / 1000);
        
        const days = Math.floor(diffSeconds / (60 * 60 * 24));        // дни
        const hours = Math.floor((diffSeconds % (60 * 60 * 24)) / (60 * 60)); // часы
        const minutes = Math.floor((diffSeconds % (60 * 60)) / 60);   // минуты
        const seconds = diffSeconds % 60;                              // секунды
        
        // ============================================
        // ЧАСТЬ 4: ВЫВОД РЕЗУЛЬТАТА
        // ============================================
        
        // Формируем текст для вывода
        const resultText = `
            <p><strong>📍 Город:</strong> ${cityName}</p>
            <p><strong>🕐 Часовой пояс:</strong> ${timezone}</p>
            <p><strong>⏳ До дня рождения осталось:</strong></p>
            <p style="font-size: 24px; color: #4CAF50;">
                ${days} дней ${hours} часов ${minutes} минут ${seconds} секунд
            </p>
        `;
        
        // Выводим результат на страницу
        document.getElementById('result').innerHTML = resultText;
        
    } catch (error) {
        // Если произошла ошибка (например, нет интернета)
        console.error('Ошибка:', error);
        alert('Произошла ошибка при поиске города. Проверьте интернет.');
    }
});
