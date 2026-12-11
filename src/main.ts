import './scss/styles.scss';
import { ProductCatalog } from './components/Models/ProductCatalog';
import { Basket } from './components/Models/Basket';
import { Buyer } from './components/Models/Buyer';
import { apiProducts } from './utils/data';
import { Api } from './components/base/Api';
import { WebLarekApi } from './components/Communication/WebLarekApi';
import { API_URL } from './utils/constants';

const productsModel = new ProductCatalog();
const basketModel = new Basket();
const buyerModel = new Buyer();
const [firstProduct, secondProduct, pricelessProduct] = apiProducts.items;

console.group('Проверка модели каталога');
console.log('Пустой каталог:', productsModel.getItems());
console.log('Изначально выбранного товара нет:', productsModel.getPreview());
productsModel.setItems(apiProducts.items);
console.log('Массив товаров из каталога:', productsModel.getItems());
console.assert(productsModel.getItems().length === apiProducts.items.length, 'Каталог должен сохранить все товары');
console.log('Поиск товара по id:', productsModel.getProduct(firstProduct.id));
console.assert(productsModel.getProduct(firstProduct.id) === firstProduct, 'Товар должен находиться по id');
console.log('Поиск отсутствующего товара:', productsModel.getProduct('missing-id'));
console.assert(productsModel.getProduct('missing-id') === undefined, 'Отсутствующий товар должен возвращать undefined');
productsModel.setPreview(firstProduct);
console.log('Товар для подробного просмотра:', productsModel.getPreview());
console.assert(productsModel.getPreview() === firstProduct, 'Выбранный товар должен сохраняться');
productsModel.setPreview(null);
console.log('Сброс подробного просмотра:', productsModel.getPreview());
console.assert(productsModel.getPreview() === null, 'Выбор должен сбрасываться');
const catalogCopy = productsModel.getItems();
catalogCopy.pop();
console.assert(productsModel.getItems().length === apiProducts.items.length, 'Изменение копии массива не должно менять каталог');
console.groupEnd();

console.group('Проверка модели корзины');
console.log('Пустая корзина:', basketModel.getItems());
console.assert(basketModel.getCount() === 0 && basketModel.getTotal() === 0, 'Пустая корзина: количество и сумма равны нулю');
basketModel.addItem(firstProduct);
basketModel.addItem(secondProduct);
console.log('Товары после добавления:', basketModel.getItems());
console.log('Количество товаров:', basketModel.getCount());
console.log('Общая стоимость:', basketModel.getTotal());
console.log('Наличие первого товара:', basketModel.hasItem(firstProduct.id));
console.assert(basketModel.getCount() === 2, 'В корзине должно быть два товара');
console.assert(basketModel.getTotal() === (firstProduct.price ?? 0) + (secondProduct.price ?? 0), 'Сумма должна соответствовать ценам товаров');
console.assert(basketModel.hasItem(firstProduct.id), 'Добавленный товар должен присутствовать');
basketModel.addItem(firstProduct);
console.log('Повторное добавление не создаёт дубликат:', basketModel.getItems());
basketModel.addItem(pricelessProduct);
console.log('Товар без цены не добавляется:', basketModel.getItems());
console.assert(basketModel.getCount() === 2, 'Дубликат и товар без цены не должны добавляться');
const basketCopy = basketModel.getItems();
basketCopy.pop();
console.assert(basketModel.getCount() === 2, 'Изменение копии массива не должно менять корзину');
basketModel.removeItem({ ...firstProduct });
console.log('Удаление товара по id:', basketModel.getItems());
console.assert(!basketModel.hasItem(firstProduct.id), 'Удалённый товар должен отсутствовать');
basketModel.removeItem(firstProduct);
console.assert(basketModel.getCount() === 1, 'Удаление отсутствующего товара не должно менять корзину');
basketModel.clear();
console.log('Корзина после очистки:', basketModel.getItems());
console.assert(basketModel.getCount() === 0 && basketModel.getTotal() === 0, 'Очистка должна обнулить количество и сумму');
console.groupEnd();

console.group('Проверка модели покупателя');
console.log('Начальные данные:', buyerModel.getData());
console.log('Ошибки пустых полей:', buyerModel.validate());
console.assert(Object.keys(buyerModel.validate()).length === 4, 'У пустой модели должно быть четыре ошибки');
buyerModel.setData({ address: 'Москва, ул. Примерная, д. 1' });
buyerModel.setData({ phone: '+7 900 000-00-00' });
console.log('Частичное обновление адреса и телефона:', buyerModel.getData());
console.log('Ошибки только незаполненных полей:', buyerModel.validate());
console.assert(buyerModel.getData().address === 'Москва, ул. Примерная, д. 1', 'Обновление телефона не должно удалять адрес');
console.assert(!buyerModel.validate().address && !buyerModel.validate().phone, 'Заполненные поля не должны содержать ошибок');
buyerModel.setData({ payment: 'online', email: 'buyer@example.com' });
console.log('Полностью заполненные данные:', buyerModel.getData());
console.log('Ошибки заполненных данных:', buyerModel.validate());
console.assert(Object.keys(buyerModel.validate()).length === 0, 'Заполненные данные должны быть валидны');
const buyerCopy = buyerModel.getData();
buyerCopy.address = '';
console.assert(buyerModel.getData().address !== '', 'Изменение полученного объекта не должно менять модель');
buyerModel.setData({ email: '   ' });
console.log('Ошибка поля, содержащего только пробелы:', buyerModel.validate());
console.assert(Boolean(buyerModel.validate().email), 'Пробелы не должны считаться заполненным полем');
buyerModel.setData({ phone: '' });
console.log('Очистка одного поля без потери остальных:', buyerModel.getData());
console.assert(buyerModel.getData().phone === '' && buyerModel.getData().payment === 'online', 'Очистка телефона не должна менять оплату');
buyerModel.clear();
console.log('Данные после очистки:', buyerModel.getData());
console.log('Ошибки после очистки:', buyerModel.validate());
console.assert(Object.values(buyerModel.getData()).every((value) => value === ''), 'Очистка должна сбросить все поля');
console.groupEnd();

const webLarekApi = new WebLarekApi(new Api(API_URL));

webLarekApi.getProducts()
    .then((response) => {
        productsModel.setItems(response.items);
        console.log('Каталог, сохранённый после загрузки с сервера:', productsModel.getItems());
        console.assert(productsModel.getItems().length === response.items.length, 'Все товары с сервера должны сохраниться в каталоге');
    })
    .catch((error: unknown) => {
        console.error('Не удалось загрузить каталог с сервера:', error);
    });
