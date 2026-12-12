import "server-only";
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { ENVELOPES, HANDS, PAPERS, SEALS } from "./options";

const userSchema = new Schema(
  {
    googleId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
  },
  { timestamps: true },
);

const sessionSchema = new Schema({
  // Only a hash is stored, so a leaked database can't be used to sign in.
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

const photoFields = {
  key: { type: String, required: true },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
};

/** A photo that was uploaded but isn't part of a sealed letter yet. */
const uploadSchema = new Schema(
  {
    ...photoFields,
    key: { type: String, required: true, unique: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

const letterSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    to: { type: String, required: true },
    from: { type: String, required: true },
    body: { type: String, required: true },
    hand: { type: String, enum: Object.keys(HANDS), required: true },
    paper: { type: String, enum: Object.keys(PAPERS), required: true },
    envelope: { type: String, enum: Object.keys(ENVELOPES), required: true },
    seal: { type: String, enum: Object.keys(SEALS), required: true },
    photos: [
      new Schema({ ...photoFields, caption: { type: String, default: "" } }, { _id: false }),
    ],
    opens: { type: Number, default: 0 },
    firstOpenedAt: { type: Date },
  },
  { timestamps: true },
);
letterSchema.index({ authorId: 1, createdAt: -1 });

function model<S extends Schema>(name: string, schema: S) {
  type Doc = InferSchemaType<S>;
  return (mongoose.models[name] as Model<Doc>) ?? mongoose.model<Doc>(name, schema);
}

export const User = model("User", userSchema);
export const Session = model("Session", sessionSchema);
export const Upload = model("Upload", uploadSchema);
export const Letter = model("Letter", letterSchema);
