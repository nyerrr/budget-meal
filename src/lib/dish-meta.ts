/* eslint-disable @typescript-eslint/no-require-imports */
import type { ImageSourcePropType } from 'react-native';

const DISH_IMAGES: Record<string, ImageSourcePropType> = {
  'Ginisang monggo': require('../../assets/images/foods/ginisang-monggo.jpg'),
  'Sinigang na baboy': require('../../assets/images/foods/Sinigang-na-Baboy.png'),
  'Tortang talong': require('../../assets/images/foods/Tortang-talong-3.png'),
  'Sinigang na galunggong': require('../../assets/images/foods/sinigang na galunggong.png'),
  'Ginisang togue with tofu': require('../../assets/images/foods/Ginisang-Togue-with-Tofu-.jpg'),
  'Tinolang manok': require('../../assets/images/foods/tinolang manok.avif'),
  'Ginisang ampalaya with egg': require('../../assets/images/foods/ginisang amplaya.jfif'),
  'Ginisang sardinas with pechay': require('../../assets/images/foods/ginisang sardinas with pechay.webp'),
};

/** Returns a real photo asset when available; returns undefined instead of placeholders. */
export function getDishImage(name: string): ImageSourcePropType | undefined {
  return DISH_IMAGES[name];
}
