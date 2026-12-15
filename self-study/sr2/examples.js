//База данних покупців
const ordersData = [
  { id: 1, customer: "Олена", city: "Київ", date: "2026-10-01", status: "new", items: [{ title: "Ноутбук", price: 30000, qty: 1 }] },
  { id: 2, customer: "Тарас", city: "Львів", date: "2026-10-02", status: "paid", items: [{ title: "Мишка", price: 500, qty: 2 }, { title: "Клавіатура", price: 1500, qty: 1 }] },
  { id: 3, customer: "Ірина", city: "Київ", date: "2026-10-05", status: "shipped", items: [{ title: "Монітор", price: 8000, qty: 1 }] },
  { id: 4, customer: "Микола", city: "Одеса", date: "2026-09-12", status: "cancelled", items: [{ title: "Телефон", price: 15000, qty: 1 }] },
  { id: 5, customer: "Оксана", city: "Харків", date: "2026-10-10", status: "paid", items: [{ title: "Навушники", price: 2000, qty: 2 }] },
  { id: 6, customer: "Андрій", city: "Київ", date: "2026-10-12", status: "new", items: [{ title: "Мишка", price: 500, qty: 1 }] },
  { id: 7, customer: "Юлія", city: "Львів", date: "2026-09-25", status: "shipped", items: [{ title: "Кабель", price: 200, qty: 5 }] },
  { id: 8, customer: "Сергій", city: "Дніпро", date: "2026-10-15", status: "paid", items: [{ title: "Телефон", price: 12000, qty: 1 }] },
  { id: 9, customer: "Наталія", "city": "Одеса", "date": "2026-10-18", "status": "cancelled", "items": [{ "title": "Чохол", "price": 400, "qty": 3 }] },
  { id: 10, customer: "Дмитро", city: "Київ", date: "2026-10-19", status: "paid", items: [{ title: "Клавіатура", price: 1500, qty: 2 }] },
  { id: 11, customer: "Анна", city: "Львів", date: "2026-08-05", status: "shipped", items: [{ title: "Ноутбук", price: 32000, qty: 1 }] },
  { id: 12, customer: "Максим", city: "Харків", date: "2026-10-22", status: "new", items: [{ title: "Мишка", price: 500, qty: 4 }] },
  { id: 13, customer: "Марія", city: "Дніпро", date: "2026-10-24", status: "paid", items: [{ title: "Колонки", price: 4000, qty: 1 }] },
  { id: 14, customer: "Олег", city: "Київ", date: "2026-10-25", status: "shipped", items: [{ title: "Навушники", price: 2000, qty: 1 }] },
  { id: 15, customer: "Світлана", city: "Одеса", date: "2026-10-26", status: "paid", items: [{ title: "Монітор", price: 8500, qty: 1 }] }
];

const loadOrders = () => ordersData;
const orderTotal = order => order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
const findOrder = (orders, id) => orders.find(o => o.id === id);
const byStatus = (orders, status) => orders.filter(o => o.status === status);
const cities = orders => [...new Set(orders.map(o => o.city))].sort((a, b) => a.localeCompare(b));

const revenueByCity = orders => orders.filter(o => o.status !== 'cancelled')
  .reduce((acc, o) => (acc[o.city] = (acc[o.city] || 0) + orderTotal(o), acc), {});

const averageOrder = orders => (v => v.length ? Math.round(v.reduce((sum, o) => sum + orderTotal(o), 0) / v.length * 100) / 100 : 0)(orders.filter(o => o.status !== 'cancelled'));

const topCustomers = (orders, n) => Object.entries(orders.filter(o => o.status !== 'cancelled').reduce((acc, o) => (acc[o.customer] = (acc[o.customer] || 0) + orderTotal(o), acc), {})).map(([customer, total]) => ({ customer, total })).sort((a, b) => b.total - a.total).slice(0, n);

const bestSeller = orders => Object.entries(orders.filter(o => o.status !== 'cancelled').flatMap(o => o.items).reduce((acc, i) => (acc[i.title] = (acc[i.title] || 0) + i.qty, acc), {})).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Немає';

const inMonth = (orders, month) => orders.filter(o => o.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));

const orders = loadOrders();
console.log(`1) Замовлень: ${orders.length}`);
console.log(`2) Сума замовлення ID 2: ${orderTotal(findOrder(orders, 2))} грн`);
console.log(`3) Пошук ID 5: ${findOrder(orders, 5)?.customer}`);
console.log(`4) Статус 'paid': ${byStatus(orders, 'paid').length}`);
console.log(`5) Міста:`, cities(orders));
console.log(`6) Виручка по містах:`, revenueByCity(orders));
console.log(`7) Середній чек: ${averageOrder(orders)} грн`);
console.log(`8) Топ-3 покупців:`, topCustomers(orders, 3));
console.log(`9) Бестселер: "${bestSeller(orders)}"`);
console.log(`10) За жовтень:`, inMonth(orders, '2026-10').map(o => `${o.date} — ${o.customer}`));
