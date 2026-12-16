import { HydratedDocument, model, Schema } from 'mongoose';

export type Role = 'user' | 'admin';

export interface IUser {
  username: string;
  email: string;
  password: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    // only returned by queries that ask for it with select('+password')
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, { password, __v, ...user }) => user,
    },
  },
);

export type UserDocument = HydratedDocument<IUser>;
export const User = model<IUser>('User', userSchema);
