import type { ImageSourcePropType } from 'react-native';

const MONGGO_IMAGE = require('../../assets/images/foods/ginisang-monggo.jpg');

const DISH_IMAGES: Record<string, ImageSourcePropType> = {
  'Ginisang monggo': MONGGO_IMAGE,
};

/** Returns a real photo asset when available; returns undefined instead of placeholders. */
export function getDishImage(name: string): ImageSourcePropType | undefined {
  return DISH_IMAGES[name];
}
