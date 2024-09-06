import { Carriage, CarriageWithPrice } from '../home/search/search.models';

export interface UniqueCarriage {
  code: string;
  name: string;
  count: number;
  availableSeats: number;
  price: number;
  rideId?: number;
}

export class CarriageObj {
  code!: string;
  name!: string;
  rows!: number;
  leftSeats!: number;
  rightSeats!: number;
  order: number;
  selectedSeat?: number | null;
  previous: CarriageObj | null;
  private readonly occupiedSeats: number[] = [];

  constructor(carData: Carriage, order: number, previous: CarriageObj | null) {
    Object.assign(this, carData);
    this.order = order;
    this.previous = previous;
  }

  private previousCountSeats(): number {
    return this.previous?.numSeatsFromHead() || 0;
  }

  data(): Carriage {
    return {
      code: this.code,
      name: this.name,
      rows: this.rows,
      leftSeats: this.leftSeats,
      rightSeats: this.rightSeats,
    };
  }

  setOccupiedSeats(seats: number[]): void {
    this.occupiedSeats.length = 0;
    seats.forEach((seat) => {
      if (seat > this.previousCountSeats()) {
        this.occupiedSeats.push(seat);
      }
    });
  }

  numSeatsFromHead(): number {
    return this.previousCountSeats() + this.countSeatsTotal();
  }

  countSeatsTotal(): number {
    return (this.leftSeats + this.rightSeats) * this.rows;
  }

  countSeatsAvailable(): number {
    return this.countSeatsTotal() - this.countSeatsOccupied();
  }

  countSeatsOccupied(): number {
    return this.occupiedSeats.length;
  }

  getSeatsOccupiedNumbers(): number[] {
    return this.occupiedSeats.map((num) => num - this.previousCountSeats());
  }

  convertNumber(visibleNumber: number): number {
    return this.previousCountSeats() + visibleNumber;
  }
}

//-------------------------------------------------------

export class TrainObj {
  carriages: CarriageObj[] = [];
  carTypes: { [key: string]: CarriageWithPrice } = {};
  rideId?: number;

  constructor(carCodes: string[], carTypes: Carriage[]) {
    let previous: CarriageObj | null = null;
    carCodes.forEach((code, index) => {
      const cariage = this.findCarriageByCode(code, carTypes);
      if (cariage) {
        const carObj = new CarriageObj(cariage, index, previous);
        previous = carObj;
        this.carriages.push(carObj);
      } else {
        console.error(`Invalid carriage code: ${code}`);
      }
    });
  }

  clearPrice(): void {
    Object.keys(this.carTypes).forEach((key) => {
      this.carTypes[key].price = 0;
    });
  }

  findCarriageByCode(code: string, carTypes: Carriage[]): Carriage | null {
    for (let i = 0; i < carTypes.length; i++) {
      if (carTypes[i].code === code) {
        if (!this.carTypes[code])
          this.carTypes[code] = { ...carTypes[i], price: 0 };
        return carTypes[i];
      }
    }
    return null;
  }

  size(): number {
    return this.carriages.length;
  }

  getUniqueCarriages(): UniqueCarriage[] {
    const carriageMap: {
      [key: string]: { countInTrain: number; availableSeats: number };
    } = {};

    this.carriages.forEach((carriage) => {
      if (carriageMap[carriage.code]) {
        carriageMap[carriage.code].countInTrain++;
        carriageMap[carriage.code].availableSeats +=
          carriage.countSeatsAvailable();
      } else {
        carriageMap[carriage.code] = {
          countInTrain: 1,
          availableSeats: carriage.countSeatsAvailable(),
        };
      }
    });

    return Object.keys(carriageMap)
      .map((code) => ({
        code,
        name: this.carTypes[code].name,
        count: carriageMap[code].countInTrain,
        availableSeats: carriageMap[code].availableSeats,
        price: this.carTypes[code].price,
        rideId: this.rideId,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  getCarriageObjsByCode(carCode: string): CarriageObj[] {
    const objs: CarriageObj[] = [];
    this.carriages.forEach((car) => {
      if (car.code === carCode) objs.push(car);
    });
    return objs;
  }

  countSeats(): number {
    if (!this.size()) return 0;
    return this.carriages[this.size() - 1].numSeatsFromHead();
  }
}
