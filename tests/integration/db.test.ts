import mongoose from 'mongoose';
import { useTestDatabase } from '../setup/db';

const Note = mongoose.model('Note', new mongoose.Schema({ text: String }));

describe('test database helper', () => {
  useTestDatabase();

  it('connects to an in-memory MongoDB', () => {
    expect(mongoose.connection.readyState).toBe(1);
  });

  it('can write and read documents', async () => {
    await Note.create({ text: 'hello' });

    expect(await Note.countDocuments()).toBe(1);
  });

  it('starts every test with empty collections', async () => {
    expect(await Note.countDocuments()).toBe(0);
  });
});
