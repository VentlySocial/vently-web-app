import { BehaviorSubject, Subscription } from 'rxjs';

export class VentlyObservable<T> {
    private subject: BehaviorSubject<T>;

    constructor(initialValue: T) {
        this.subject = new BehaviorSubject<T>(initialValue);
    }

    public get value(): T {
        return this.subject.getValue();
    }

    public set value(value: T) {
        this.subject.next(value);
    }

    public subscribe(observer: (value: T) => void): Subscription {
        return this.subject.subscribe(observer);
    }
}