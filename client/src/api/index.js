import axios from 'axios'

// const API = axios.create({ baseURL: 'http://localhost:5000'})
const API = axios.create({ baseURL: process.env.REACT_APP_API})

API.interceptors.request.use((req) => {
    if(localStorage.getItem('profile')) {
        req.headers.authorization = `Bearer ${JSON.parse(localStorage.getItem('profile')).token}`
    }

    return req
})

// export const fetchInvoices =() => API.get('/invoices')
export const fetchInvoice =(id) => API.get(`/invoices/${id}`)
export const addInvoice =( invoice ) => API.post('/invoices', invoice)
export const updateInvoice = (id, updatedInvoice) => API.patch(`/invoices/${id}`, updatedInvoice)
export const deleteInvoice =(id) => API.delete(`/invoices/${id}`)
export const fetchInvoicesByUser = (searchQuery) => API.get(`/invoices?searchQuery=${searchQuery.search}`);

export const fetchClient = (id) => API.get(`/clients/${id}`);
export const fetchClients = (page) => API.get(`/clients?page=${page}`);
export const addClient =( client ) => API.post('/clients', client)
export const updateClient = (id, updatedClient) => API.patch(`/clients/${id}`, updatedClient)
export const deleteClient =(id) => API.delete(`/clients/${id}`)
export const fetchClientsByUser = (searchQuery) => API.get(`/clients/user?searchQuery=${searchQuery.search}`);


export const signIn =(formData)=> API.post('/users/signin', formData)
export const signUp =(formData)=> API.post('/users/signup', formData)
export const forgot = (formData) => API.post('/users/forgot', formData);
export const reset = (formData) => API.post('/users/reset', formData);

export const fetchProfilesBySearch = (searchQuery) => API.get(`/profiles/search?searchQuery=${searchQuery.search || searchQuery.year || 'none'}`);
export const fetchProfile = (id) => API.get(`/profiles/${id}`)
export const fetchProfiles = () => API.get('/profiles');
export const fetchProfilesByUser = (searchQuery) => API.get(`/profiles?searchQuery=${searchQuery.search}`)
export const createProfile = (newProfile) => API.post('/profiles', newProfile);
export const updateProfile = (id, updatedProfile) => API.patch(`/profiles/${id}`, updatedProfile);
export const deleteProfile = (id) => API.delete(`/profiles/${id}`);

// --- STATEFUL MOCK OVERRIDE ---
const USE_MOCK = true;
if (USE_MOCK) {
    let mockStore = JSON.parse(localStorage.getItem('mockStore'));
    
    // Inject default seed data with high-fidelity financial analytics properties
    if (!mockStore || !mockStore.seededWithPayments) {
        const generatedClients = Array.from({ length: 15 }, (_, i) => ({
            _id: `client_gen_${i}`,
            name: `Global Enterprise ${i + 1}`,
            email: `contact${i + 1}@globalenterprise.com`,
            phone: `555-0${i.toString().padStart(3, '0')}`,
            address: `${i * 100 + 10} Startup Ave.`,
            userId: ['developer_id'],
            createdAt: new Date(Date.now() - 86400000 * Math.floor(Math.random() * 30)).toISOString()
        }));
        
        const generatedInvoices = Array.from({ length: 45 }, (_, i) => {
            const rawTotal = ((i % 5 + 1) * 50 * 10) + ((i % 3 + 1) * 500);
            const chance = Math.random();
            let status = 'Unpaid';
            let totalAmountReceived = 0;
            const paymentRecords = [];
            const isOverdue = chance < 0.2; // 20% overdue
            const paymentDate = new Date(Date.now() - 86400000 * Math.floor(Math.random() * 20));

            if (chance >= 0.2 && chance < 0.5) {
                status = 'Partial';
                totalAmountReceived = Math.floor(rawTotal / 2);
                paymentRecords.push({
                    _id: `pay_${i}_1`,
                    amountPaid: totalAmountReceived,
                    datePaid: paymentDate.toISOString(),
                    paymentMethod: ['Bank Transfer', 'Credit Card', 'Cash'][i % 3],
                    note: 'First installment',
                    paidBy: generatedClients[i % generatedClients.length].name
                });
            } else if (chance >= 0.5) {
                status = 'Paid';
                totalAmountReceived = rawTotal;
                paymentRecords.push({
                    _id: `pay_${i}_1`,
                    amountPaid: rawTotal,
                    datePaid: paymentDate.toISOString(),
                    paymentMethod: ['Bank Transfer', 'Credit Card', 'Check'][i % 3],
                    note: 'Paid in full',
                    paidBy: generatedClients[i % generatedClients.length].name
                });
            }

            return {
                _id: `inv_gen_${i}`,
                invoiceNumber: `INV-1${i.toString().padStart(3, '0')}`,
                dueDate: isOverdue ? new Date(Date.now() - 86400000 * 5).toISOString() : new Date(Date.now() + 86400000 * 25).toISOString(),
                client: generatedClients[i % generatedClients.length],
                items: [
                    { itemName: 'UI/UX Design Phase', quantity: '10', unitPrice: `${(i % 5 + 1) * 50}`, discount: '0' },
                    { itemName: 'Backend Setup', quantity: '1', unitPrice: `${(i % 3 + 1) * 500}`, discount: '0' }
                ],
                rates: '',
                vat: 0,
                subTotal: rawTotal,
                total: rawTotal,
                status: status,
                paymentRecords: paymentRecords,
                totalAmountReceived: totalAmountReceived,
                currency: 'USD',
                createdAt: new Date(Date.now() - 86400000 * Math.floor(Math.random() * 30)).toISOString(),
                creator: ['developer_id']
            };
        });

        mockStore = {
            invoices: generatedInvoices,
            clients: generatedClients,
            profiles: [{ _id: 'developer_id', name: 'Developer Mode', email: 'dev@test.com' }],
            seededWithPayments: true
        };
        // Reset localStorage with this new expanded seeded data
        localStorage.setItem('mockStore', JSON.stringify(mockStore));
    }
    
    const saveMockStore = () => localStorage.setItem('mockStore', JSON.stringify(mockStore));
    const genId = () => Math.random().toString(36).substring(2, 9);
    
    API.get = async (url) => {
        if (url.includes('/invoices')) {
            if (url.includes('?searchQuery=')) return { data: { data: mockStore.invoices } };
            const id = url.split('/').pop();
            if (id !== 'invoices') return { data: mockStore.invoices.find(i => i._id === id) || {} };
            return { data: { data: mockStore.invoices } };
        }
        if (url.includes('/clients')) {
            if (url.includes('?searchQuery=') || url.includes('?page=')) return { data: { data: mockStore.clients, currentPage: 1, numberOfPages: 1 } };
            const id = url.split('/').pop();
            if (id !== 'clients') return { data: mockStore.clients.find(i => i._id === id) || {} };
            return { data: { data: mockStore.clients } };
        }
        if (url.includes('/profiles')) {
            if (url.includes('/search')) return { data: mockStore.profiles };
            const id = url.split('/').pop();
            if (id !== 'profiles') return { data: mockStore.profiles.find(i => i._id === id) || {} };
            return { data: mockStore.profiles };
        }
        return { data: {} };
    };

    API.post = async (url, data) => {
        const newItem = { _id: genId(), createdAt: new Date().toISOString(), ...data };
        if (url.includes('/invoices')) {
            mockStore.invoices.push(newItem);
        } else if (url.includes('/clients')) {
            mockStore.clients.push(newItem);
        } else if (url.includes('/profiles')) {
          mockStore.profiles.push(newItem);
        } else if (url.includes('/users')) {
            return { data: { result: { name: 'Developer Mode', _id: 'developer_id', email: 'dev@test.com' }, token: 'dev-token' } };
        }
        saveMockStore();
        return { data: newItem };
    };

    API.patch = async (url, data) => {
        let updatedItem = { ...data };
        const id = url.split('/').pop();
        if (url.includes('/invoices/')) {
            mockStore.invoices = mockStore.invoices.map(i => i._id === id ? { ...i, ...updatedItem } : i);
            updatedItem = mockStore.invoices.find(i => i._id === id);
        } else if (url.includes('/clients/')) {
            mockStore.clients = mockStore.clients.map(i => i._id === id ? { ...i, ...updatedItem } : i);
            updatedItem = mockStore.clients.find(i => i._id === id);
        } else if (url.includes('/profiles/')) {
            mockStore.profiles = mockStore.profiles.map(i => i._id === id ? { ...i, ...updatedItem } : i);
            updatedItem = mockStore.profiles.find(i => i._id === id);
        }
        saveMockStore();
        return { data: updatedItem };
    };

    API.delete = async (url) => {
        const id = url.split('/').pop();
        if (url.includes('/invoices/')) mockStore.invoices = mockStore.invoices.filter(i => i._id !== id);
        else if (url.includes('/clients/')) mockStore.clients = mockStore.clients.filter(i => i._id !== id);
        else if (url.includes('/profiles/')) mockStore.profiles = mockStore.profiles.filter(i => i._id !== id);
        saveMockStore();
        return { data: { message: 'Deleted successfully' } };
    };
}