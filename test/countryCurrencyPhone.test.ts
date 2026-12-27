import { expect } from 'chai';
import { beforeEach, describe, it } from 'mocha';
import { CountryCurrencyPhone } from '../src/country-currency-phone';
import { ICountryCurrencyPhone } from '../src/interfaces';
import * as fs from 'fs';
import * as path from 'path';

const db: ICountryCurrencyPhone[] = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../src/db.json'), 'utf-8'),
);

const germany: ICountryCurrencyPhone = {
  country: { names: ['Germany'], alpha2: 'DE', alpha3: 'DEU' },
  currency: { name: 'Euro', alpha3: 'EUR', symbol: '€' },
  phoneCodes: ['+49'],
};

const iran: ICountryCurrencyPhone = {
  country: {
    names: [
      'Iran',
      'Iran, Islamic Republic of',
      'Iran (Islamic Republic of)',
      'Iran, Islamic Republic of Persian Gulf',
      'Iran (Islamic Republic of Persian Gulf)',
    ],
    alpha2: 'IR',
    alpha3: 'IRN',
  },
  currency: { name: 'Iranian Rial', alpha3: 'IRR', symbol: 'IRR' },
  phoneCodes: ['+98'],
};

const canada: ICountryCurrencyPhone = {
  country: { names: ['Canada'], alpha2: 'CA', alpha3: 'CAN' },
  currency: { name: 'Canadian Dollar', alpha3: 'CAD', symbol: 'CA$' },
  phoneCodes: ['+1'],
};

const unitedStates: ICountryCurrencyPhone = {
  country: { names: ['United States'], alpha2: 'US', alpha3: 'USA' },
  currency: { name: 'US Dollar', alpha3: 'USD', symbol: '$' },
  phoneCodes: ['+1'],
};

const poundCountries = ['GB', 'GG', 'GS', 'IM', 'JE'];

function newRecord(alpha2: string, alpha3: string): ICountryCurrencyPhone {
  return {
    country: { names: ['New name 1', 'New name 2'], alpha2, alpha3 },
    currency: { name: 'New currency', alpha3: 'NEW', symbol: 'NEW$' },
    phoneCodes: ['+000 1', '+000 2'],
  };
}

function alpha2s(records: ICountryCurrencyPhone[]): string[] {
  return records.map((record) => record.country.alpha2);
}

function answers(
  countryCurrencyPhone: CountryCurrencyPhone,
  records: ICountryCurrencyPhone[],
): unknown[] {
  return [
    countryCurrencyPhone.getAll(),
    ...records.map(({ country, currency, phoneCodes }) => [
      country.names.map((name) => countryCurrencyPhone.getByCountryName(name)),
      countryCurrencyPhone.getByCountryAlpha2(country.alpha2),
      countryCurrencyPhone.getByCountryAlpha3(country.alpha3),
      countryCurrencyPhone.getByCurrencyName(currency.name),
      countryCurrencyPhone.getByCurrencyAlpha3(currency.alpha3),
      countryCurrencyPhone.getByCurrencySymbol(currency.symbol),
      phoneCodes.map((code) => countryCurrencyPhone.getByPhoneCode(code)),
    ]),
  ];
}

describe('CountryCurrencyPhone', () => {
  let countryCurrencyPhone: CountryCurrencyPhone;

  beforeEach(() => {
    countryCurrencyPhone = new CountryCurrencyPhone();
  });

  describe('getByCountryName', () => {
    it('should get the record by each of its names', () => {
      for (const name of iran.country.names) {
        expect(countryCurrencyPhone.getByCountryName(name)).to.deep.equal(iran);
      }
    });

    it('should get undefined for an unknown name', () => {
      expect(countryCurrencyPhone.getByCountryName('Unknown')).to.equal(
        undefined,
      );
    });
  });

  describe('getByCountryAlpha2', () => {
    it('should get the record', () => {
      expect(countryCurrencyPhone.getByCountryAlpha2('DE')).to.deep.equal(
        germany,
      );
    });

    it('should get undefined for an unknown code', () => {
      expect(countryCurrencyPhone.getByCountryAlpha2('UK')).to.equal(undefined);
      expect(countryCurrencyPhone.getByCountryAlpha2('DEU')).to.equal(
        undefined,
      );
    });
  });

  describe('getByCountryAlpha3', () => {
    it('should get the record', () => {
      expect(countryCurrencyPhone.getByCountryAlpha3('DEU')).to.deep.equal(
        germany,
      );
    });

    it('should get undefined for an unknown code', () => {
      expect(countryCurrencyPhone.getByCountryAlpha3('UnK')).to.equal(
        undefined,
      );
      expect(countryCurrencyPhone.getByCountryAlpha3('DE')).to.equal(undefined);
    });
  });

  describe('getByCurrencyName', () => {
    it('should get every record with the currency', () => {
      const records = countryCurrencyPhone.getByCurrencyName('Pound Sterling');

      expect(alpha2s(records)).to.have.members(poundCountries);
    });

    it('should get an empty array for an unknown name', () => {
      expect(countryCurrencyPhone.getByCurrencyName('Unknown')).to.deep.equal(
        [],
      );
    });
  });

  describe('getByCurrencyAlpha3', () => {
    it('should get every record with the currency', () => {
      const records = countryCurrencyPhone.getByCurrencyAlpha3('GBP');

      expect(alpha2s(records)).to.have.members(poundCountries);
    });

    it('should get an empty array for an unknown code', () => {
      expect(countryCurrencyPhone.getByCurrencyAlpha3('UnK')).to.deep.equal([]);
    });
  });

  describe('getByCurrencySymbol', () => {
    it('should get every record with the currency', () => {
      const records = countryCurrencyPhone.getByCurrencySymbol('£');

      expect(alpha2s(records)).to.have.members(poundCountries);
    });

    it('should get an empty array for an unknown symbol', () => {
      expect(countryCurrencyPhone.getByCurrencySymbol('Unknown')).to.deep.equal(
        [],
      );
    });
  });

  describe('getByPhoneCode', () => {
    it('should get every record with the phone code', () => {
      expect(countryCurrencyPhone.getByPhoneCode('+1')).to.deep.equal([
        canada,
        unitedStates,
      ]);
    });

    it('should get the record by each of its phone codes', () => {
      for (const phoneCode of ['+1 809', '+1 829', '+1 849']) {
        const records = countryCurrencyPhone.getByPhoneCode(phoneCode);

        expect(alpha2s(records)).to.deep.equal(['DO']);
      }
    });

    it('should get an empty array for an unknown phone code', () => {
      expect(countryCurrencyPhone.getByPhoneCode('+0')).to.deep.equal([]);
    });
  });

  describe('getAll', () => {
    it('should get all records', () => {
      expect(countryCurrencyPhone.getAll()).to.deep.equal(db);
    });
  });

  describe('addToDB', () => {
    it('should add a new record to every lookup', () => {
      const item = newRecord('ZZ', 'ZZZ');

      countryCurrencyPhone.addToDB(item);

      for (const name of item.country.names) {
        expect(countryCurrencyPhone.getByCountryName(name)).to.equal(item);
      }
      expect(countryCurrencyPhone.getByCountryAlpha2('ZZ')).to.equal(item);
      expect(countryCurrencyPhone.getByCountryAlpha3('ZZZ')).to.equal(item);
      expect(
        countryCurrencyPhone.getByCurrencyName('New currency'),
      ).to.deep.equal([item]);
      expect(countryCurrencyPhone.getByCurrencyAlpha3('NEW')).to.deep.equal([
        item,
      ]);
      expect(countryCurrencyPhone.getByCurrencySymbol('NEW$')).to.deep.equal([
        item,
      ]);
      for (const phoneCode of item.phoneCodes) {
        expect(countryCurrencyPhone.getByPhoneCode(phoneCode)).to.deep.equal([
          item,
        ]);
      }
      expect(countryCurrencyPhone.getAll()).to.deep.equal([...db, item]);
    });

    it('should add a new record to an existing currency and phone code', () => {
      const item = newRecord('ZZ', 'ZZZ');
      item.currency = { ...canada.currency };
      item.phoneCodes = ['+1'];

      countryCurrencyPhone.addToDB(item);

      expect(countryCurrencyPhone.getByCurrencyAlpha3('CAD')).to.deep.equal([
        canada,
        item,
      ]);
      expect(countryCurrencyPhone.getByPhoneCode('+1')).to.deep.equal([
        canada,
        unitedStates,
        item,
      ]);
    });

    describe('replacing', () => {
      it('should replace the record in every lookup', () => {
        const item = newRecord('IR', 'IRN');

        countryCurrencyPhone.addToDB(item);

        for (const name of iran.country.names) {
          expect(countryCurrencyPhone.getByCountryName(name)).to.equal(
            undefined,
          );
        }
        expect(
          countryCurrencyPhone.getByCurrencyName('Iranian Rial'),
        ).to.deep.equal([]);
        expect(countryCurrencyPhone.getByCurrencyAlpha3('IRR')).to.deep.equal(
          [],
        );
        expect(countryCurrencyPhone.getByCurrencySymbol('IRR')).to.deep.equal(
          [],
        );
        expect(countryCurrencyPhone.getByPhoneCode('+98')).to.deep.equal([]);

        expect(countryCurrencyPhone.getByCountryName('New name 1')).to.equal(
          item,
        );
        expect(countryCurrencyPhone.getByCountryAlpha2('IR')).to.equal(item);
        expect(countryCurrencyPhone.getByCountryAlpha3('IRN')).to.equal(item);
        expect(countryCurrencyPhone.getByCurrencyAlpha3('NEW')).to.deep.equal([
          item,
        ]);
        expect(countryCurrencyPhone.getByPhoneCode('+000 2')).to.deep.equal([
          item,
        ]);
        expect(countryCurrencyPhone.getAll()).to.deep.equal(
          db.map((record) => (record.country.alpha2 === 'IR' ? item : record)),
        );
      });

      it('should find the new record once by a value it keeps', () => {
        const item: ICountryCurrencyPhone = {
          ...iran,
          country: { ...iran.country, names: ['Iran', 'New name'] },
        };

        countryCurrencyPhone.addToDB(item);

        expect(countryCurrencyPhone.getByCountryName('Iran')).to.equal(item);
        expect(countryCurrencyPhone.getByCurrencyAlpha3('IRR')).to.deep.equal([
          item,
        ]);
        expect(countryCurrencyPhone.getByPhoneCode('+98')).to.deep.equal([
          item,
        ]);
      });

      it('should keep other countries with the same currency or phone code', () => {
        const euro = alpha2s(countryCurrencyPhone.getByCurrencyAlpha3('EUR'));

        countryCurrencyPhone.addToDB(newRecord('DE', 'DEU'));
        countryCurrencyPhone.addToDB(newRecord('US', 'USA'));

        const otherEuro = euro.filter((alpha2) => alpha2 !== 'DE');
        for (const records of [
          countryCurrencyPhone.getByCurrencyName('Euro'),
          countryCurrencyPhone.getByCurrencyAlpha3('EUR'),
          countryCurrencyPhone.getByCurrencySymbol('€'),
        ]) {
          expect(alpha2s(records)).to.deep.equal(otherEuro);
        }
        expect(countryCurrencyPhone.getByPhoneCode('+1')).to.deep.equal([
          canada,
        ]);
      });

      it('should replace a record that was changed in place', () => {
        const record = countryCurrencyPhone.getByCountryAlpha2('DE');
        record.country.names = ['New name'];
        record.currency = {
          name: 'New currency',
          alpha3: 'NEW',
          symbol: 'NEW$',
        };
        record.phoneCodes = ['+000'];

        countryCurrencyPhone.addToDB(record);

        expect(countryCurrencyPhone.getByCountryName('Germany')).to.equal(
          undefined,
        );
        for (const records of [
          countryCurrencyPhone.getByCurrencyName('Euro'),
          countryCurrencyPhone.getByCurrencyAlpha3('EUR'),
          countryCurrencyPhone.getByCurrencySymbol('€'),
          countryCurrencyPhone.getByPhoneCode('+49'),
        ]) {
          expect(records).to.not.include(record);
        }
        expect(countryCurrencyPhone.getByCountryName('New name')).to.equal(
          record,
        );
        expect(
          countryCurrencyPhone.getByCurrencyName('New currency'),
        ).to.deep.equal([record]);
        expect(countryCurrencyPhone.getByPhoneCode('+000')).to.deep.equal([
          record,
        ]);
        expect(countryCurrencyPhone.getAll()).to.have.lengthOf(db.length);
      });

      it('should keep a name that another country has taken over', () => {
        const item = newRecord('ZZ', 'ZZZ');
        item.country.names = ['Germany'];
        countryCurrencyPhone.addToDB(item);

        countryCurrencyPhone.addToDB(newRecord('DE', 'DEU'));

        expect(countryCurrencyPhone.getByCountryName('Germany')).to.equal(item);
      });

      it('should keep the old record when the new one is malformed', () => {
        const before = answers(new CountryCurrencyPhone(), db);
        const item = newRecord('DE', 'DEU');
        delete item.phoneCodes;

        expect(() => countryCurrencyPhone.addToDB(item)).to.throw(TypeError);

        expect(answers(countryCurrencyPhone, db)).to.deep.equal(before);
        expect(countryCurrencyPhone.getByCountryName('New name 1')).to.equal(
          undefined,
        );
      });
    });

    describe('rejected input', () => {
      const alpha2Error = 'Country alpha2 already exists!';
      const alpha3Error = 'Country alpha3 already exists!';

      for (const { title, alpha2, alpha3, error } of [
        {
          title: 'only the alpha2 exists',
          alpha2: 'DE',
          alpha3: 'ZZZ',
          error: alpha2Error,
        },
        {
          title: 'only the alpha3 exists',
          alpha2: 'ZZ',
          alpha3: 'DEU',
          error: alpha3Error,
        },
        {
          title: 'the codes belong to different records',
          alpha2: 'DE',
          alpha3: 'FRA',
          error: alpha2Error,
        },
      ]) {
        it(`should throw and change nothing when ${title}`, () => {
          const item = newRecord(alpha2, alpha3);
          const before = answers(countryCurrencyPhone, [...db, item]);

          expect(() => countryCurrencyPhone.addToDB(item)).to.throw(error);

          expect(answers(countryCurrencyPhone, [...db, item])).to.deep.equal(
            before,
          );
        });
      }

      it('should throw when one code of a record was changed in place', () => {
        const record = countryCurrencyPhone.getByCountryAlpha2('DE');
        record.country.alpha2 = 'ZZ';

        expect(() => countryCurrencyPhone.addToDB(record)).to.throw(
          alpha3Error,
        );

        expect(countryCurrencyPhone.getByCountryAlpha2('ZZ')).to.equal(
          undefined,
        );
        expect(countryCurrencyPhone.getAll()).to.have.lengthOf(db.length);
      });
    });
  });
});
