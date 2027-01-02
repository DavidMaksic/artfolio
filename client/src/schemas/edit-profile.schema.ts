import { updateProfileSchema } from "@artfolio/shared";

const { shape } = updateProfileSchema;

export const editProfileSchema = updateProfileSchema
  .pick({ username: true, displayName: true })
  .extend({
    bio: shape.bio.unwrap(),
    location: shape.location.unwrap(),
    website: shape.website.unwrap(),
    availableForCommissions: shape.availableForCommissions.unwrap(),
  });
