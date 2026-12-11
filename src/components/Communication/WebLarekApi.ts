import type { IApi, IOrder, IOrderResult, IProductList } from '../../types';

export class WebLarekApi {
    constructor(protected api: IApi) {}

    getProducts(): Promise<IProductList> {
        return this.api.get<IProductList>('/product/');
    }

    createOrder(order: IOrder): Promise<IOrderResult> {
        return this.api.post<IOrderResult>('/order/', order);
    }
}
