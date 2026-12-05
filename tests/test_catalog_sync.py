import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from catalog_sync import collect, acceptable


def make_meal(i):
    return {'idMeal':str(i),'strMeal':'Sūri grikių ir kiaušinių keptuvė '+str(i),'strCategory':'Breakfast','strArea':'Lithuanian',
        'strMealThumb':'https://www.themealdb.com/images/meals/'+str(i)+'.jpg',
        'strInstructions':'Prepare the ingredients and heat the pan. Simmer vegetables carefully, then serve with egg and toast. Check that the food is thoroughly cooked.',
        'strIngredient1':'Egg', 'strIngredient2':'Bread','strIngredient3':'Salt','strIngredient4':'Onion'}


def test_catalog_fetch_collects_only_genuine_unique_meals():
    def fetch_letter(letter):
        return {'meals':[make_meal(1),make_meal(ord(letter))]}
    meals,success,errors=collect(fetch_letter)
    assert success==26 and errors==[]
    assert len(meals)==27
    assert all(acceptable(x) for x in meals)


def test_catalog_does_not_count_desserts_or_empty_steps():
    m=make_meal(2)
    m['strCategory']='Dessert'
    assert not acceptable(m)
    m['strCategory']='Breakfast'
    m['strInstructions']='stir'
    assert not acceptable(m)
