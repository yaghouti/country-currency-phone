import * as fs from 'fs';
import * as path from 'path';
import { ICountryCurrencyPhone } from './interfaces';

export class CountryCurrencyPhone {
  private readonly countryNames: Map<string, ICountryCurrencyPhone>;
  private readonly countryAlpha2s: Map<string, ICountryCurrencyPhone>;
  private readonly countryAlpha3s: Map<string, ICountryCurrencyPhone>;
  private readonly currencyNames: Map<string, Set<ICountryCurrencyPhone>>;
  private readonly currencyAlpha3s: Map<string, Set<ICountryCurrencyPhone>>;
  private readonly currencySymbols: Map<string, Set<ICountryCurrencyPhone>>;
  private readonly phoneCodes: Map<string, Set<ICountryCurrencyPhone>>;

  constructor() {
    this.countryNames = new Map<string, ICountryCurrencyPhone>();
    this.countryAlpha2s = new Map<string, ICountryCurrencyPhone>();
    this.countryAlpha3s = new Map<string, ICountryCurrencyPhone>();
    this.currencyNames = new Map<string, Set<ICountryCurrencyPhone>>();
    this.currencyAlpha3s = new Map<string, Set<ICountryCurrencyPhone>>();
    this.currencySymbols = new Map<string, Set<ICountryCurrencyPhone>>();
    this.phoneCodes = new Map<string, Set<ICountryCurrencyPhone>>();
    this.loadDb();
  }

  public getByCountryName(name: string): ICountryCurrencyPhone | undefined {
    return this.countryNames.get(name);
  }

  public getByCountryAlpha2(alpha2: string): ICountryCurrencyPhone | undefined {
    return this.countryAlpha2s.get(alpha2);
  }

  public getByCountryAlpha3(alpha3: string): ICountryCurrencyPhone | undefined {
    return this.countryAlpha3s.get(alpha3);
  }

  public getByCurrencyName(name: string): ICountryCurrencyPhone[] {
    const items: ICountryCurrencyPhone[] = [];
    this.currencyNames.get(name)?.forEach((item) => {
      items.push(item);
    });

    return items;
  }

  public getByCurrencyAlpha3(alpha3: string): ICountryCurrencyPhone[] {
    const items: ICountryCurrencyPhone[] = [];
    this.currencyAlpha3s.get(alpha3)?.forEach((item) => {
      items.push(item);
    });

    return items;
  }

  public getByCurrencySymbol(symbol: string): ICountryCurrencyPhone[] {
    const items: ICountryCurrencyPhone[] = [];
    this.currencySymbols.get(symbol)?.forEach((item) => {
      items.push(item);
    });

    return items;
  }

  public getByPhoneCode(phoneCode: string): ICountryCurrencyPhone[] {
    const items: ICountryCurrencyPhone[] = [];
    this.phoneCodes.get(phoneCode)?.forEach((item) => {
      items.push(item);
    });

    return items;
  }

  public getAll(): ICountryCurrencyPhone[] {
    const items: ICountryCurrencyPhone[] = [];
    this.countryAlpha2s.forEach((item) => {
      items.push(item);
    });

    return items;
  }

  public addToDB(item: ICountryCurrencyPhone): void {
    const { alpha2, alpha3 } = item.country;
    const existingRecord = this.getByCountryAlpha2(alpha2);
    if (existingRecord !== this.getByCountryAlpha3(alpha3)) {
      throw new Error(
        existingRecord
          ? 'Country alpha2 already exists!'
          : 'Country alpha3 already exists!',
      );
    }

    const names = [...item.country.names];
    const entries: [Map<string, Set<ICountryCurrencyPhone>>, string][] = [
      [this.currencyNames, item.currency.name],
      [this.currencyAlpha3s, item.currency.alpha3],
      [this.currencySymbols, item.currency.symbol],
    ];
    item.phoneCodes.forEach((phoneCode) => {
      entries.push([this.phoneCodes, phoneCode]);
    });

    if (existingRecord) {
      this.removeFromLookups(existingRecord);
    }

    for (const name of names) {
      this.countryNames.set(name, item);
    }

    this.countryAlpha2s.set(alpha2, item);

    this.countryAlpha3s.set(alpha3, item);

    for (const [lookup, key] of entries) {
      const itemSet = lookup.get(key);
      if (itemSet) {
        itemSet.add(item);
      } else {
        lookup.set(key, new Set<ICountryCurrencyPhone>().add(item));
      }
    }
  }

  private removeFromLookups(record: ICountryCurrencyPhone): void {
    this.countryNames.forEach((item, name) => {
      if (item === record) {
        this.countryNames.delete(name);
      }
    });

    for (const lookup of [
      this.currencyNames,
      this.currencyAlpha3s,
      this.currencySymbols,
      this.phoneCodes,
    ]) {
      lookup.forEach((itemSet, key) => {
        if (itemSet.delete(record) && itemSet.size === 0) {
          lookup.delete(key);
        }
      });
    }
  }

  private loadDb(): void {
    const db: ICountryCurrencyPhone[] = JSON.parse(
      fs.readFileSync(path.join(__dirname, './db.json'), 'utf-8'),
    );

    for (const item of db) {
      this.addToDB(item);
    }
  }
}
