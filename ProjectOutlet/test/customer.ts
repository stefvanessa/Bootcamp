import { Customer } from '../bzl';
import { CustomerState } from '../config/enums';
import { CustomerConstructorInfo } from '../ProjectBank/src/types';

let mockCustomer: Customer;
const mockAge = 29;
let mockProductList: string[];

jest.useFakeTimers();

beforeEach(() => {
    mockProductList = ['productA', 'productB', 'productC'];
    const customerInfo: CustomerConstructorInfo = {
        name: 'customerA',
        age: mockAge
    }

    mockCustomer = new Customer(customerInfo);
});

describe('order a product based on the received options', () => {
    it("randomly orders a product from the following list: 'productA', 'productB', 'productC'", () => {
        mockCustomer['operatorState'] = CustomerState.busy;
        expect(mockProductList).toContain(
            mockCustomer['orderProducts'](mockProductList).productName
        );
    });
    it("throws an Error if Customer is in the 'idle' state, he can't order if he is waiting in queue", () => {
        mockCustomer['operatorState'] = CustomerState.idle;
        expect(() => {
            mockCustomer['orderProducts'](mockProductList);
        }).toThrow('Customer is not in the right state to place an order!');
    });
    it("throws an Error if Customer is in the 'expired' state", () => {
        mockCustomer['operatorState'] = CustomerState.expired;
        expect(() => {
            mockCustomer['orderProducts'](mockProductList);
        }).toThrow('Customer is not in the right state to place an order!');
    });
    it('throws an Error if Customer has nothing else to order', () => {
        mockCustomer['operatorState'] = CustomerState.busy;
        mockCustomer['orderProgress'] = mockCustomer['numberOfProductsToOrder'] + 1;
        expect(() => {
            mockCustomer['orderProducts'](mockProductList);
        }).toThrow('Customer has nothing else to order!');
    });
});
