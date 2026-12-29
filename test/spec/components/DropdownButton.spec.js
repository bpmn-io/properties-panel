import { expect } from 'chai';

import { spy as sinonSpy } from 'sinon';

import {
  render
} from '@testing-library/preact/pure';

import axe from 'axe-core';

import TestContainer from 'mocha-test-container-support';

import {
  query as domQuery
} from 'min-dom';

import {
  insertCoreStyles
} from 'test/TestHelper';

import { DropdownButton } from 'src/components/DropdownButton';

import { clickInput } from 'test/TestHelper';

insertCoreStyles();


describe('<DropdownButton>', function() {

  let container;

  beforeEach(function() {
    container = TestContainer.get(this);
  });


  describe('rendering', function() {

    it('should render', function() {

      // when
      const rendered = render(<DropdownButton>Click</DropdownButton>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);

      // then
      expect(dropdownButtonNode).to.exist;
    });


    it('should render menu items', function() {

      // given
      const menuItems = [
        { entry: <span id="my-menu-item">hello</span> }
      ];

      // when
      const rendered = render(
        <DropdownButton menuItems={ menuItems }>Click</DropdownButton>, { container });

      const menuItemNode = domQuery('#my-menu-item', rendered.container);

      // then
      expect(menuItemNode).to.exist;
    });


    it('should render action item', function() {

      // given
      const menuItems = [
        { entry: 'Click me', action() {} }
      ];

      // when
      const rendered = render(
        <DropdownButton menuItems={ menuItems }>Click</DropdownButton>, { container });

      const actionNode = domQuery(
        '.bio-properties-panel-dropdown-button__menu-item--actionable', rendered.container);

      // then
      expect(actionNode).to.exist;
    });


    it('should render separator', function() {

      // given
      const menuItems = [
        { separator: true }
      ];

      // when
      const rendered = render(
        <DropdownButton menuItems={ menuItems }>Click</DropdownButton>, { container });

      const separatorNode = domQuery(
        '.bio-properties-panel-dropdown-button__menu-item--separator', rendered.container);

      // then
      expect(separatorNode).to.exist;
    });

  });


  describe('open/close', function() {

    it('should open when clicked', function() {

      // given
      const rendered = render(<DropdownButton>Click</DropdownButton>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);

      // when
      clickInput(dropdownButtonNode);

      // then
      expect(dropdownButtonNode.className).to.contain('open');
    });


    it('should close when clicked again', function() {

      // given
      const rendered = render(<DropdownButton>Click</DropdownButton>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);

      // when
      clickInput(dropdownButtonNode);
      clickInput(dropdownButtonNode);

      // then
      expect(dropdownButtonNode.className).not.to.contain('open');
    });


    it('should close when action item is clicked', function() {

      // given
      const menuItems = [
        { entry: 'Click me', action() {} }
      ];
      const rendered = render(
        <DropdownButton menuItems={ menuItems }>Click</DropdownButton>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      clickInput(dropdownButtonNode);

      // when
      const actionNode = domQuery(
        '.bio-properties-panel-dropdown-button__menu-item--actionable', rendered.container);
      clickInput(actionNode);

      // then
      expect(dropdownButtonNode.className).not.to.contain('open');
    });


    it('should close when clicked outside of menu', function() {

      // given
      const rendered = render(<DropdownButton>Click</DropdownButton>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      clickInput(dropdownButtonNode);

      // when
      clickInput(container);

      // then
      expect(dropdownButtonNode.className).not.to.contain('open');
    });


    it('should NOT close when clicked inside of menu', function() {

      // given
      const menuItems = [
        { entry: <span id="my-menu-item">hello</span> }
      ];
      const rendered = render(
        <DropdownButton menuItems={ menuItems }>Click</DropdownButton>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      clickInput(dropdownButtonNode);

      // when
      const menuItemNode = domQuery('#my-menu-item', rendered.container);
      clickInput(menuItemNode);

      // then
      expect(dropdownButtonNode.className).to.contain('open');
    });

  });


  describe('menu', function() {

    const menuItems = [
      { entry: 'Click me', action() {} }
    ];

    function getMenu(node) {
      return domQuery('.bio-properties-panel-dropdown-button__menu', node);
    }


    it('should show menu as popover when opened', function() {

      // given
      const rendered = render(
        <DropdownButton menuItems={ menuItems }>Click</DropdownButton>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      const menuNode = getMenu(rendered.container);

      // assume
      expect(menuNode.matches(':popover-open')).to.be.false;

      // when
      clickInput(dropdownButtonNode);

      // then
      expect(menuNode.matches(':popover-open')).to.be.true;
      expect(menuNode.getBoundingClientRect().height).to.be.above(0);
    });


    it('should hide popover when closed', function() {

      // given
      const rendered = render(
        <DropdownButton menuItems={ menuItems }>Click</DropdownButton>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      const menuNode = getMenu(rendered.container);

      clickInput(dropdownButtonNode);

      // when
      clickInput(dropdownButtonNode);

      // then
      expect(menuNode.matches(':popover-open')).to.be.false;
    });


    it('should hide popover when unmounted', function() {

      // given
      const rendered = render(
        <DropdownButton menuItems={ menuItems }>Click</DropdownButton>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      const menuNode = getMenu(rendered.container);

      clickInput(dropdownButtonNode);

      // when
      rendered.unmount();

      // then
      expect(menuNode.matches(':popover-open')).to.be.false;
    });


    it('should align menu with button', function() {

      // given
      const rendered = render(
        <div style="position: fixed; top: 0; left: 0; width: 200px">
          <DropdownButton menuItems={ menuItems }>Click</DropdownButton>
        </div>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      const menuNode = getMenu(rendered.container);

      // when
      clickInput(dropdownButtonNode);

      // then
      const buttonBounds = dropdownButtonNode.getBoundingClientRect();
      const menuBounds = menuNode.getBoundingClientRect();

      expect(menuBounds.right).to.be.closeTo(buttonBounds.right - 5, 1);
      expect(menuBounds.top).to.be.closeTo(buttonBounds.bottom - 5, 1);
      expect(menuBounds.width).to.be.at.least(buttonBounds.width - 10);
    });


    it('should NOT be clipped by overflow container', function() {

      // given
      const rendered = render(
        <div style="position: fixed; top: 0; left: 0; overflow: hidden; height: 10px">
          <DropdownButton menuItems={ menuItems }>Click</DropdownButton>
        </div>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      const menuNode = getMenu(rendered.container);
      const actionNode = domQuery(
        '.bio-properties-panel-dropdown-button__menu-item--actionable', menuNode);

      // when
      clickInput(dropdownButtonNode);

      // then
      const containerBounds = rendered.container.firstChild.getBoundingClientRect();
      const actionBounds = actionNode.getBoundingClientRect();

      expect(actionBounds.top).to.be.at.least(containerBounds.bottom);

      expect(document.elementFromPoint(
        actionBounds.left + actionBounds.width / 2,
        actionBounds.top + actionBounds.height / 2
      )).to.equal(actionNode);
    });


    it('should NOT be covered by elements with higher z-index', function() {

      // given
      const rendered = render(
        <div style="position: fixed; top: 0; left: 0; width: 200px">
          <DropdownButton menuItems={ menuItems }>Click</DropdownButton>
          <div style="position: relative; z-index: 1000; height: 100px; background: red" />
        </div>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      const actionNode = domQuery(
        '.bio-properties-panel-dropdown-button__menu-item--actionable', rendered.container);

      // when
      clickInput(dropdownButtonNode);

      // then
      const actionBounds = actionNode.getBoundingClientRect();

      expect(document.elementFromPoint(
        actionBounds.left + actionBounds.width / 2,
        actionBounds.top + actionBounds.height / 2
      )).to.equal(actionNode);
    });


    it('should flip upwards if there is no space below', function() {

      // given
      const rendered = render(
        <div style="position: fixed; bottom: 0; right: 0; width: 200px">
          <DropdownButton menuItems={ menuItems }>Click</DropdownButton>
        </div>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      const menuNode = getMenu(rendered.container);

      // when
      clickInput(dropdownButtonNode);

      // then
      const buttonBounds = dropdownButtonNode.getBoundingClientRect();
      const menuBounds = menuNode.getBoundingClientRect();

      expect(menuBounds.bottom).to.be.closeTo(buttonBounds.top + 5, 1);
      expect(menuBounds.bottom).to.be.at.most(window.innerHeight);
    });


    it('should anchor multiple menus to their own button', function() {

      // given
      const rendered = render(
        <div style="position: fixed; top: 0; left: 0; display: flex; justify-content: space-between; width: 400px">
          <DropdownButton class="first" menuItems={ menuItems }>First</DropdownButton>
          <DropdownButton class="second" menuItems={ menuItems }>Second</DropdownButton>
        </div>, { container });

      const firstNode = domQuery('.first', rendered.container);
      const secondNode = domQuery('.second', rendered.container);

      // when
      clickInput(firstNode);

      // then
      expect(getMenu(firstNode).getBoundingClientRect().right).to.be.closeTo(
        firstNode.getBoundingClientRect().right - 5, 1);

      // when
      clickInput(secondNode);

      // then
      expect(getMenu(secondNode).getBoundingClientRect().right).to.be.closeTo(
        secondNode.getBoundingClientRect().right - 5, 1);
    });

  });


  describe('action', function() {

    it('should call action item is clicked', function() {

      // given
      const spy = sinonSpy();
      const menuItems = [
        { entry: 'Click me', action: spy }
      ];
      const rendered = render(
        <DropdownButton menuItems={ menuItems }>Click</DropdownButton>, { container });

      const dropdownButtonNode = domQuery('.bio-properties-panel-dropdown-button', rendered.container);
      clickInput(dropdownButtonNode);

      // when
      const actionNode = domQuery(
        '.bio-properties-panel-dropdown-button__menu-item--actionable', rendered.container);
      clickInput(actionNode);

      // then
      expect(spy).to.have.been.calledOnce;
    });


    it('should focus trigger before calling action', function() {

      // given
      const spy = sinonSpy(() => document.activeElement);
      const menuItems = [
        { entry: 'Click me', action: spy }
      ];
      const rendered = render(
        <DropdownButton menuItems={ menuItems }><button>Click</button></DropdownButton>, { container });

      const triggerNode = domQuery('button', rendered.container);
      triggerNode.focus();
      clickInput(triggerNode);

      const actionNode = domQuery(
        '.bio-properties-panel-dropdown-button__menu-item--actionable', rendered.container);
      actionNode.focus();

      // when
      clickInput(actionNode);

      // then
      expect(document.activeElement).to.equal(triggerNode);
      expect(spy).to.have.been.calledOnce;
      expect(spy).to.have.returned(triggerNode);
    });


    it('should focus non-button trigger before calling action', function() {

      // given
      const spy = sinonSpy(() => document.activeElement);
      const menuItems = [
        { entry: 'Click me', action: spy }
      ];
      const rendered = render(
        <DropdownButton menuItems={ menuItems }><div class="trigger" tabIndex="0">Click</div></DropdownButton>, { container });

      const triggerNode = domQuery('.trigger', rendered.container);
      triggerNode.focus();
      clickInput(triggerNode);

      const actionNode = domQuery(
        '.bio-properties-panel-dropdown-button__menu-item--actionable', rendered.container);
      actionNode.focus();

      // when
      clickInput(actionNode);

      // then
      expect(document.activeElement).to.equal(triggerNode);
      expect(spy).to.have.returned(triggerNode);
    });


    it('should not move focus if menu is not focused', function() {

      // given
      const spy = sinonSpy(() => document.activeElement);
      const menuItems = [
        { entry: 'Click me', action: spy }
      ];
      const rendered = render(
        <DropdownButton menuItems={ menuItems }><button>Click</button></DropdownButton>, { container });

      const triggerNode = domQuery('button', rendered.container);
      triggerNode.focus();
      clickInput(triggerNode);

      triggerNode.blur();

      const actionNode = domQuery(
        '.bio-properties-panel-dropdown-button__menu-item--actionable', rendered.container);

      // when
      clickInput(actionNode);

      // then
      expect(spy).to.have.been.calledOnce;
      expect(spy).not.to.have.returned(triggerNode);
      expect(document.activeElement).not.to.equal(triggerNode);
    });


    it('should restore trigger focus after closing dialog opened by action', function() {

      // given
      const menuItems = [
        { entry: 'Review changes', action: () => dialogNode.showModal() }
      ];
      const rendered = render(
        <>
          <DropdownButton menuItems={ menuItems }><button>Click</button></DropdownButton>
          <dialog>
            <button onClick={ () => dialogNode.close() }>Cancel</button>
          </dialog>
        </>, { container });

      const triggerNode = domQuery('button', rendered.container);
      const dialogNode = domQuery('dialog', rendered.container);
      const cancelNode = domQuery('button', dialogNode);

      triggerNode.focus();
      clickInput(triggerNode);

      const actionNode = domQuery(
        '.bio-properties-panel-dropdown-button__menu-item--actionable', rendered.container);
      actionNode.focus();
      clickInput(actionNode);

      expect(dialogNode.open).to.be.true;
      expect(document.activeElement).to.equal(cancelNode);

      // when
      clickInput(cancelNode);

      // then
      expect(dialogNode.open).to.be.false;
      expect(document.activeElement).to.equal(triggerNode);
    });

  });


  describe('a11y', function() {

    it('should have no violations', async function() {

      // given
      this.timeout(5000);

      // given
      const menuItems = [
        { entry: 'Click me' }
      ];

      const { container: node } = render(
        <DropdownButton menuItems={ menuItems }>Click</DropdownButton>, { container });

      // when
      const results = await axe.run(node, {
        runOnly: [ 'best-practice', 'wcag2a', 'wcag2aa' ]
      });

      // then
      expect(results.passes).to.be.not.empty;
      expect(results.violations).to.be.empty;
    });

  });

});
