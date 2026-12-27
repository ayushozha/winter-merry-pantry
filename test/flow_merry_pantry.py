"""Messy quantities, guest changes, mobile navigation and saved dinner plans."""
from playwright.sync_api import expect

def run(p,narrow,snap,out):
    del out
    def q(sel):
        return p.locator(sel)
    def send(value):
        q('#message').fill(value)
        q('#message').press('Enter')
    def switch(view):
        if narrow:
            q(f'#views [data-view={view}]').click()
    def tab(name):
        q(f'#tabs [data-tab={name}]').click()
    expect(q('#suggest button')).to_have_count(3)
    snap('welcome',{'title':'h1','first':'#suggest button','input':'#message'})
    q('#suggest button').first.click()
    expect(q('.bot').last).to_contain_text('on hand')
    expect(q('#people')).to_have_text('6 guests')
    expect(q('#time')).to_have_text('7:00 PM')
    snap('party',{'title':'h1','prompt':'.bot:last-child','answer':'.mine','input':'#message','send':'#send-now'})
    q('#message').fill('I have 1 kg potatoes, 4 apples and oil')
    snap('typed',{'input':'#message','send':'#send-now'})
    q('#send-now').click()
    switch('plan')
    expect(q('#contents')).to_contain_text('200 g')
    expect(q('#contents')).to_contain_text('Apples2')
    snap('shopping',{'title':'#occasion','items':'#contents','tab':'#tabs [data-tab=shopping]'})
    switch('chat')
    send('Actually, make it 8 at 6:30pm')
    switch('plan')
    expect(q('#people')).to_have_text('8 guests')
    expect(q('#time')).to_have_text('6:30 PM')
    expect(q('summary').first).to_contain_text('2 pies')
    snap('revise',{'people':'#people','menu':'#contents','list':'#tabs [data-tab=shopping]'})
    tab('shopping')
    expect(q('#contents')).to_contain_text('600 g')
    expect(q('#contents')).to_contain_text('Apples4')
    snap('totals',{'items':'#contents','menu':'#tabs [data-tab=menu]'})
    tab('menu')
    q('summary').first.click()
    expect(q('details[open]')).to_contain_text('Mushrooms 1.2 kg')
    snap('ingredients',{'swap':'details[open] button','items':'#contents'})
    q('details[open] button').click()
    expect(q('summary').first).to_contain_text('Lentil hash')
    snap('swap',{'schedule':'#tabs [data-tab=timeline]','items':'#contents'})
    tab('timeline')
    expect(q('.event').last).to_contain_text('6:30 PMServe 8 guests')
    snap('timeline',{'card':'#plan','save':'#save','events':'#contents'})
    with p.expect_download() as file:
        q('#save').click()
    assert file.value.suggested_filename=='merry-pantry.txt'
    exported=file.value.path().read_text(encoding='utf-8')
    assert 'Lentil hash' in exported and '8 guests at 6:30 PM' in exported
    assert '[ ] Potatoes · 600 g' in exported and 'I have' not in exported
    snap('saved',{'notice':'#notice','save':'#save'})
    switch('chat')
    send('<img src=x onerror=alert(1)>')
    expect(q('.mine').last).to_have_text('<img src=x onerror=alert(1)>')
    expect(q('.mine img')).to_have_count(0)
    send('allergy to lentils')
    expect(q('.bot').last).to_contain_text('can’t check')
    q('#restart').click()
    q('[value=cancel]').click()
    expect(q('#people')).to_have_text('8 guests')
    q('#restart').click()
    q('[value=reset]').click()
    expect(q('.mine')).to_have_count(0)
    expect(q('#people')).to_have_text('6 guests')
    send('New Year’s Eve for 4 at 00:15')
    send('Timeline')
    expect(q('#contents')).to_contain_text('Day before')
    expect(q('.event').last).to_contain_text('12:15 AM')
