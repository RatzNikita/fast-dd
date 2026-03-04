import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type CatalogSeed = {
  nameRu: string;
  category: string;
  kcal100g: number;
  protein100g: number;
  fat100g: number;
  carbs100g: number;
  aliases?: string[];
};

function buildProducts(names: string[], category: string, macros: Omit<CatalogSeed, "nameRu" | "category" | "aliases">): CatalogSeed[] {
  return names.map((name) => ({
    nameRu: name,
    category,
    ...macros,
    aliases: [name.toLowerCase()]
  }));
}

const products: CatalogSeed[] = [
  { nameRu: "яйцо куриное", category: "protein", kcal100g: 157, protein100g: 12.7, fat100g: 10.9, carbs100g: 0.7, aliases: ["яйцо", "куриное яйцо", "eggs"] },
  { nameRu: "куриная грудка", category: "protein", kcal100g: 113, protein100g: 23.6, fat100g: 1.9, carbs100g: 0, aliases: ["грудка", "курица", "филе курицы"] },
  { nameRu: "говядина постная", category: "protein", kcal100g: 187, protein100g: 18.9, fat100g: 12.4, carbs100g: 0, aliases: ["говядина"] },
  { nameRu: "лосось", category: "fish", kcal100g: 208, protein100g: 20, fat100g: 13, carbs100g: 0, aliases: ["семга", "salmon"] },
  { nameRu: "тунец", category: "fish", kcal100g: 132, protein100g: 28, fat100g: 1.3, carbs100g: 0, aliases: ["tuna"] },
  { nameRu: "рис отварной", category: "grain", kcal100g: 116, protein100g: 2.6, fat100g: 0.3, carbs100g: 24.9, aliases: ["рис", "белый рис"] },
  { nameRu: "гречка отварная", category: "grain", kcal100g: 110, protein100g: 4.2, fat100g: 1.1, carbs100g: 21.3, aliases: ["гречка"] },
  { nameRu: "овсянка на воде", category: "grain", kcal100g: 88, protein100g: 3, fat100g: 1.7, carbs100g: 15, aliases: ["овсянка", "каша овсяная"] },
  { nameRu: "картофель отварной", category: "vegetable", kcal100g: 82, protein100g: 2, fat100g: 0.4, carbs100g: 18.1, aliases: ["картошка", "картофель"] },
  { nameRu: "хлеб пшеничный", category: "bakery", kcal100g: 265, protein100g: 8.1, fat100g: 3.2, carbs100g: 49.2, aliases: ["батон", "белый хлеб"] },
  { nameRu: "творог 5%", category: "dairy", kcal100g: 121, protein100g: 17.2, fat100g: 5, carbs100g: 2.8, aliases: ["творог"] },
  { nameRu: "кефир 2.5%", category: "dairy", kcal100g: 53, protein100g: 2.9, fat100g: 2.5, carbs100g: 4, aliases: ["кефир"] },
  { nameRu: "молоко 2.5%", category: "dairy", kcal100g: 52, protein100g: 2.8, fat100g: 2.5, carbs100g: 4.7, aliases: ["молоко"] },
  { nameRu: "йогурт натуральный", category: "dairy", kcal100g: 62, protein100g: 4.3, fat100g: 2, carbs100g: 6.2, aliases: ["йогурт"] },
  { nameRu: "оливковое масло", category: "fat", kcal100g: 884, protein100g: 0, fat100g: 100, carbs100g: 0, aliases: ["масло оливковое", "olive oil"] },
  { nameRu: "сливочное масло", category: "fat", kcal100g: 748, protein100g: 0.5, fat100g: 82.5, carbs100g: 0.8, aliases: ["масло сливочное"] },
  { nameRu: "банан", category: "fruit", kcal100g: 89, protein100g: 1.1, fat100g: 0.3, carbs100g: 22.8, aliases: ["banana"] },
  { nameRu: "яблоко", category: "fruit", kcal100g: 47, protein100g: 0.4, fat100g: 0.4, carbs100g: 9.8, aliases: ["apple"] },
  { nameRu: "апельсин", category: "fruit", kcal100g: 43, protein100g: 0.9, fat100g: 0.2, carbs100g: 8.1, aliases: ["orange"] },
  { nameRu: "арахис", category: "nuts", kcal100g: 567, protein100g: 25.8, fat100g: 49.2, carbs100g: 16.1, aliases: ["peanut"] }
];

products.push(...buildProducts([
  "огурец", "помидор", "капуста белокочанная", "морковь", "свекла", "кабачок", "баклажан", "перец сладкий", "лук репчатый", "брокколи", "цветная капуста", "шпинат", "салат айсберг", "сельдерей", "редис", "тыква", "чеснок", "зеленый горошек", "фасоль стручковая", "кукуруза", "руккола", "пекинская капуста", "щавель", "спаржа", "кинза"
], "vegetable", { kcal100g: 32, protein100g: 1.8, fat100g: 0.3, carbs100g: 5.4 }));

products.push(...buildProducts([
  "груша", "киви", "ананас", "манго", "виноград", "персик", "абрикос", "слива", "черешня", "вишня", "клубника", "малина", "черника", "голубика", "арбуз", "дыня", "грейпфрут", "мандарин", "папайя", "гранат"
], "fruit", { kcal100g: 56, protein100g: 0.8, fat100g: 0.3, carbs100g: 12.5 }));

products.push(...buildProducts([
  "индейка филе", "кролик", "свинина постная", "печень говяжья", "сердце говяжье", "треска", "хек", "минтай", "креветки", "мидии", "кальмар", "сардина", "скумбрия", "форель", "камбала", "яичный белок", "протеин изолят", "нут вареный", "чечевица вареная", "фасоль вареная"
], "protein", { kcal100g: 142, protein100g: 20.5, fat100g: 4.5, carbs100g: 4.2 }));

products.push(...buildProducts([
  "перловка отварная", "булгур отварной", "пшено отварное", "кус-кус", "киноа отварная", "макароны из твердых сортов", "спагетти", "лаваш", "хлеб ржаной", "хлеб цельнозерновой", "рис бурый", "рис басмати", "рис жасмин", "ячневая каша", "манная каша"
], "grain", { kcal100g: 124, protein100g: 3.9, fat100g: 1.2, carbs100g: 24.6 }));

products.push(...buildProducts([
  "сыр российский", "сыр моцарелла", "сыр гауда", "сметана 15%", "ряженка", "айран", "йогурт греческий", "творог 2%", "творог 9%", "молоко 1%"
], "dairy", { kcal100g: 132, protein100g: 9.5, fat100g: 6.3, carbs100g: 4.4 }));

products.push(...buildProducts([
  "миндаль", "грецкий орех", "фундук", "кешью", "фисташки", "семечки подсолнечника", "семена тыквы", "кунжут", "чиа", "лен"
], "nuts", { kcal100g: 598, protein100g: 19.6, fat100g: 53.3, carbs100g: 16.2 }));

products.push(...buildProducts([
  "борщ", "щи", "куриный суп", "уха", "суп-пюре овощной", "окрошка", "солянка", "харчо", "лапша куриная", "чечевичный суп"
], "meal", { kcal100g: 58, protein100g: 2.8, fat100g: 2.2, carbs100g: 6.4 }));

products.push(...buildProducts([
  "плов", "голубцы", "котлета куриная", "котлета говяжья", "омлет", "сырники", "блины", "пельмени", "вареники", "греческий салат", "цезарь салат", "винегрет", "оливье", "шакшука", "пюре картофельное"
], "meal", { kcal100g: 164, protein100g: 7.3, fat100g: 7.1, carbs100g: 17.6 }));

async function main() {
  await prisma.entryItem.deleteMany();
  await prisma.entry.deleteMany();
  await prisma.productCatalog.deleteMany();

  await prisma.productCatalog.createMany({
    data: products.map((product) => ({
      nameRu: product.nameRu,
      aliases: product.aliases ?? [product.nameRu.toLowerCase()],
      category: product.category,
      kcal100g: product.kcal100g,
      protein100g: product.protein100g,
      fat100g: product.fat100g,
      carbs100g: product.carbs100g
    }))
  });

  // eslint-disable-next-line no-console
  console.log(`Seeded ${products.length} catalog products.`);
}

main()
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

