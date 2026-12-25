from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parent
html=(root/'test-browser.html').read_text().replace("import {setup} from './dist/frontend.js';",(root/'dist/frontend.js').read_text().replace('export function setup','function setup'))
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1280,'height':800});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/api/v1/images/**',lambda r:r.fulfill(status=404,body='test'))
    page.set_content(html);page.get_by_role('button',name='Load gallery').click();page.locator('#drawer .gs-tile').first.wait_for()
    drawer=page.locator('#drawer');drawer.locator('.gs-compact-nav summary').click();d=drawer.locator('.gs-nav-section[data-section="Chats"]');d.locator('.gs-nav-heading').click();assert d.locator('.gs-nav-heading').get_attribute('aria-expanded')=='false';assert d.locator('.gs-nav-items').is_hidden()
    page.get_by_role('button',name='Expand ↗').click();exp=page.locator('.gs-expanded');side=exp.locator('.gs-side');chat=side.locator('[data-section="Chats"]');lib=side.locator('[data-section="Library"]');assert chat.locator('.gs-nav-heading').get_attribute('aria-expanded')=='false';assert lib.locator('.gs-nav-heading').get_attribute('aria-expanded')=='true'
    chat.locator('.gs-nav-heading').click();chat.get_by_role('button',name='Test chat · 75').click();assert exp.locator('.gs-side [data-album="chat:c1"]').get_attribute('aria-current')=='true';chat.locator('.gs-nav-heading').click();assert exp.locator('.gs-side [data-album="chat:c1"]').get_attribute('aria-current')=='true';assert d.locator('.gs-nav-heading').get_attribute('aria-expanded')=='false'
    lib.locator('.gs-nav-heading').click();assert lib.locator('.gs-nav-items').is_hidden();assert chat.locator('.gs-nav-items').is_hidden();assert side.locator('[data-section="Collections"] .gs-nav-items').is_visible()
    exp.get_by_role('button',name='Refresh',exact=True).click();exp.get_by_text('75 images · 1 chats · 0 archived').wait_for();assert chat.locator('.gs-nav-heading').get_attribute('aria-expanded')=='false';assert lib.locator('.gs-nav-heading').get_attribute('aria-expanded')=='false'
    page.set_viewport_size({'width':600,'height':800});mobile=exp.locator('.gs-compact-nav');assert mobile.is_visible();assert side.is_hidden();assert mobile.locator('[data-section="Chats"] .gs-nav-heading').get_attribute('aria-expanded')=='false';
    if mobile.get_attribute('open') is None: mobile.locator('summary').click()
    mobile.locator('[data-section="Chats"] .gs-nav-heading').click();assert d.locator('.gs-nav-heading').get_attribute('aria-expanded')=='true'
    page.evaluate('window.failPreference=true');mobile.locator('[data-section="Chats"] .gs-nav-heading').click();exp.get_by_text('Section preference not saved: Mock storage failure').wait_for();assert mobile.locator('[data-section="Chats"] .gs-nav-heading').get_attribute('aria-expanded')=='false';assert not errors,errors
    page.evaluate('window.cleanup()');browser.close();print('PASS: Chromium mock host: independent collapse, shared drawer/sidebar/mobile state, active selection preservation, refresh persistence, preference error handling.')
