import type { IBuyer, TBuyerErrors, TPayment } from '../../types';

export class Buyer {
    protected payment: TPayment | null = null;
    protected address = '';
    protected phone = '';
    protected email = '';

    setData(data: Partial<IBuyer>): void {
        if (data.payment !== undefined) this.payment = data.payment;
        if (data.address !== undefined) this.address = data.address;
        if (data.phone !== undefined) this.phone = data.phone;
        if (data.email !== undefined) this.email = data.email;
    }

    getData(): IBuyer {
        return {
            payment: this.payment,
            address: this.address,
            phone: this.phone,
            email: this.email,
        };
    }

    clear(): void {
        this.payment = null;
        this.address = '';
        this.phone = '';
        this.email = '';
    }

    validate(): TBuyerErrors {
        const errors: TBuyerErrors = {};

        if (!this.payment) errors.payment = 'Не выбран вид оплаты';
        if (!this.address.trim()) errors.address = 'Укажите адрес';
        if (!this.phone.trim()) errors.phone = 'Укажите телефон';
        if (!this.email.trim()) errors.email = 'Укажите емэйл';

        return errors;
    }
}
