import assert from 'node:assert/strict';

export async function eliminateOthers(page,identity,mobile=false){
  const seal=page.locator('.identity-entry-submit');
  const others=page.locator('.case-file:not([data-person="'+identity+'"]) button');
  assert.equal(await others.count(),3);
  const mark=button=>mobile?button.tap():button.click();
  for(const button of await others.all()){
    assert(await seal.isDisabled());
    await mark(button);
  }
  assert(await seal.isEnabled());
  await mark(others.first());
  assert(await seal.isDisabled());
  await mark(others.first());
  assert(await seal.isEnabled());
}
