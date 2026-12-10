import { expect } from 'chai';

import {
  render,
  cleanup
} from '@testing-library/preact/pure';

import { fireEvent, waitFor } from '@testing-library/preact';

import TestContainer from 'mocha-test-container-support';

import {
  query as domQuery
} from 'min-dom';

import {
  expectNoViolations,
  insertCoreStyles
} from 'test/TestHelper';

import Tooltip from 'src/components/entries/Tooltip';

import { TooltipContext } from '../../../src/context';
import { useRef } from 'preact/hooks';

insertCoreStyles();


describe('<Tooltip>', function() {

  let container, parent;

  beforeEach(function() {
    parent = TestContainer.get(this);
    parent.style.marginLeft = 'auto';
    parent.style.width = '50vw';

    container = document.createElement('div');
    container.classList.add('bio-properties-panel');

    parent.appendChild(container);
  });

  afterEach(function() {
    cleanup();
  });

  async function openTooltip(element, focus = false) {
    focus ? element.focus() : fireEvent.mouseEnter(element);

    await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.exist, { timeout: 50 });
  }

  async function closeTooltip(element, blur = false) {
    blur ? element.blur() : fireEvent.mouseLeave(element);

    await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.not.exist, { timeout: 50 });
  }


  describe('render', function() {

    it('should not render by default', function() {

      // given
      const result = createTooltip({ container });

      // then
      expect(domQuery('.bio-properties-panel-tooltip-wrapper', result.container)).to.exist;
      expect(domQuery('.bio-properties-panel-tooltip', result.container)).to.not.exist;
    });


    it('should render if trigger element is hovered', async function() {

      // given
      createTooltip({ container });
      const element = domQuery('.bio-properties-panel-tooltip-wrapper', container);

      // when
      await openTooltip(element);

      // then
      expect(domQuery('.bio-properties-panel-tooltip')).to.exist;
    });


    it('should not render if trigger element no longer hovered - mouse', async function() {

      // given
      createTooltip({ container });
      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

      // when
      await openTooltip(wrapper);

      // then
      expect(domQuery('.bio-properties-panel-tooltip')).to.exist;

      // when
      await closeTooltip(wrapper);

      // expect
      await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.not.exist, { timeout: 50 });
    });


    it('should render inside parent if defined', async function() {

      // given
      render(<TooltipWithParent />,{ container });

      const element = domQuery('.bio-properties-panel-tooltip-wrapper', container);

      // when
      await openTooltip(element);

      // then
      expect(domQuery('.bio-properties-panel-tooltip')).to.exist;
      expect(domQuery('.bio-properties-panel-tooltip').parentElement).to.equal(domQuery('#parent'));
    });

  });


  describe('position', function() {

    it('should render beside trigger element', async function() {

      // given
      createTooltip({ container });
      const element = domQuery('#componentId', container);
      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

      // when
      await openTooltip(wrapper);

      // then
      const elementRect = element.getBoundingClientRect();

      waitFor(() => {
        const tooltipRect = domQuery('.bio-properties-panel-tooltip').getBoundingClientRect();
        expect(tooltipRect.top).to.equal(elementRect.top - 10);
        expect(tooltipRect.right).to.equal(elementRect.x);
      });
    });


    it('should allow position override', async function() {

      // given
      createTooltip({ container, position: 'right: 100px; top: 0' });

      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

      // when
      await openTooltip(wrapper);

      // then
      const tooltip = domQuery('.bio-properties-panel-tooltip');
      expect(tooltip.style.right).to.equal('100px');
      expect(tooltip.style.top).to.equal('0px');

    });


    it('should adjust position and arrow when tooltip doesn\'t fit viewport (bottom)', async function() {

      // given

      // Create a tall tooltip content to ensure overflow
      const tallContent = <div>
        {Array.from({ length: 10 }, (_, i) => <p key={ i }>tooltip text line {i}</p>)}
      </div>;

      const viewportHeight = window.innerHeight;
      container.style.position = 'fixed';
      container.style.top = `${viewportHeight - 150}px`; // 150px from bottom

      createTooltip({ container, value: tallContent });
      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

      // when
      await openTooltip(wrapper);

      // then
      const tooltip = domQuery('.bio-properties-panel-tooltip');
      let tooltipRect;

      // Tooltip should be adjusted to fit within viewport
      await waitFor(() => {
        tooltipRect = tooltip.getBoundingClientRect();
        expect(tooltipRect.bottom).to.be.equal(viewportHeight);
      });

      // Arrow margin-top should be adjusted from default 16px
      const arrow = domQuery('.bio-properties-panel-tooltip-arrow');
      const arrowStyle = window.getComputedStyle(arrow);
      const arrowMarginTop = parseInt(arrowStyle.marginTop);
      expect(arrowMarginTop).to.not.equal(16);

      // Arrow should still be within tooltip bounds
      const arrowRect = arrow.getBoundingClientRect();
      expect(arrowRect.top).to.be.at.least(tooltipRect.top);
      expect(arrowRect.bottom).to.be.at.most(tooltipRect.bottom);
    });

  });


  describe('direction', function() {

    it('should render to the right by default', async function() {

      // given
      createTooltip({ container });
      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

      // when
      await openTooltip(wrapper);

      // then
      const tooltip = domQuery('.bio-properties-panel-tooltip');
      expect(tooltip.classList.contains('right')).to.be.true;
    });


    it('should attach direction class to tooltip', async function() {

      // given
      createTooltip({ container, direction: 'left' });
      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

      // when
      await openTooltip(wrapper);

      // then
      const tooltip = domQuery('.bio-properties-panel-tooltip');
      expect(tooltip.classList.contains('left')).to.be.true;
    });

  });


  describe('content', function() {

    it('should render tooltip content', async function() {

      // given
      const tooltipContent = <div>
        <div>tooltip text</div>
        <a href="#">some link</a>
      </div>;

      createTooltip({ container, value: tooltipContent });
      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

      // when
      await openTooltip(wrapper);

      // then
      const tooltipContentNode = domQuery('.bio-properties-panel-tooltip-content');
      expect(tooltipContentNode).to.exist;
      expect(tooltipContentNode.innerHTML).to.equal(
        '<div><div>tooltip text</div><a href="#">some link</a></div>'
      );
    });

  });


  it('should render with tooltip if set per context', async function() {

    // given
    const tooltipConfig = { tooltipCheckbox: (element) => 'myContextDesc' };

    createTooltip({
      container,
      id: 'tooltipCheckbox',
      value: null,
      tooltipConfig,

      getTooltipForId: (id, element) => tooltipConfig[id](element)
    });

    const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

    // then
    await openTooltip(wrapper);

    const tooltipContentNode = domQuery('.bio-properties-panel-tooltip-content');
    expect(tooltipContentNode).to.exist;
    expect(tooltipContentNode.textContent).to.equal('myContextDesc');
  });


  it('should render tooltip set per props over context', async function() {

    // given
    const tooltipConfig = { tooltipCheckbox: (element) => 'myContextDesc' };

    createTooltip({
      container,
      id: 'tooltipCheckbox',
      value: 'myPropsTooltip',
      tooltipConfig,
      getTooltipForId: (id, element) => tooltipConfig[id](element)
    });

    const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

    // then
    await openTooltip(wrapper);

    const tooltipContentNode = domQuery('.bio-properties-panel-tooltip-content');
    expect(tooltipContentNode).to.exist;
    expect(tooltipContentNode.textContent).to.equal('myPropsTooltip');
  });


  describe('focus', function() {

    describe('trigger element', function() {

      it('should not persist tooltip when opened with mouse', async function() {

        // given
        createTooltip({ container });
        const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);
        await openTooltip(wrapper);

        // when
        await closeTooltip(wrapper);

        // then
        await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.not.exist, { timeout: 50 });
      });


      it('should not persist tooltip when opened with mouse - render portal', async function() {

        // given
        render(<TooltipWithParent />,{ container });

        const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

        // when
        await openTooltip(wrapper);

        // when
        wrapper.focus();
        await closeTooltip(wrapper);

        // then
        await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.not.exist, { timeout: 50 });
      });


      it('should persist tooltip when opened with keyboard focus', async function() {

        // given
        createTooltip({ container });
        const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);
        await openTooltip(wrapper, true);

        // when
        fireEvent.mouseMove(wrapper);

        // then
        expect(domQuery('.bio-properties-panel-tooltip')).to.exist;
      });


      it('should persist tooltip when opened with keyboard focus - render portal', async function() {

        // given
        render(<TooltipWithParent />,{ container });

        const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

        // when
        await openTooltip(wrapper, true);

        // when
        fireEvent.mouseMove(container);

        // then
        expect(domQuery('.bio-properties-panel-tooltip')).to.exist;
      });


      it('should hide tooltip on Escape key', async function() {

        // given
        createTooltip({ container });
        const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);
        await openTooltip(wrapper, true); // open via focus

        // when
        fireEvent.keyDown(wrapper, { key: 'Escape', code: 'Escape' });

        // then
        await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.not.exist, { timeout: 50 });
      });

    });


    describe('focusable', function() {

      it('should make the wrapper a tab stop by default', function() {

        // given
        createTooltip({ container });
        const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

        // then
        expect(wrapper.getAttribute('tabIndex')).to.equal('0');
      });


      it('should not make the wrapper a tab stop when focusable=false', function() {

        // given
        createTooltip({
          container,
          focusable: false,
          children: <button id="trigger">Fix</button>
        });

        const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

        // then
        expect(wrapper.getAttribute('tabIndex')).to.be.null;
      });


      it('should show tooltip when a focusable child is focused', async function() {

        // given
        createTooltip({
          container,
          focusable: false,
          children: <button id="trigger">Fix</button>
        });

        const trigger = domQuery('#trigger', container);

        // when
        trigger.focus();

        // then
        await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.exist, { timeout: 50 });
      });


      it('should hide tooltip when the focusable child is blurred', async function() {

        // given
        createTooltip({
          container,
          focusable: false,
          children: <button id="trigger">Fix</button>
        });

        const trigger = domQuery('#trigger', container);
        trigger.focus();
        await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.exist, { timeout: 50 });

        // when
        trigger.blur();

        // then
        await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.not.exist, { timeout: 50 });
      });

    });


    describe('tooltip content', function() {

      it('should not persist tooltip - mouse focus', async function() {

        // given
        const tooltipContent = <div>
          <a id="link" href="#">some link</a>
        </div>;

        createTooltip({ container, value: tooltipContent });
        const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);
        await openTooltip(wrapper);

        // when
        const link = domQuery('#link', container);

        link.focus();
        await closeTooltip(wrapper);

        // then
        await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.not.exist, { timeout: 50 });
      });


      it('should persist tooltip - keyboard focus', async function() {

        // given
        const tooltipContent = <div>
          <a id="link" href="#">some link</a>
        </div>;

        createTooltip({ container, value: tooltipContent });
        const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);
        await openTooltip(wrapper, true);

        // when
        const link = domQuery('#link', container);
        link.focus();
        fireEvent.mouseMove(wrapper);

        // then
        expect(domQuery('.bio-properties-panel-tooltip')).to.exist;
      });


      it('should keep tooltip open during text selection in tooltip', async function() {

        // given
        const tooltipContent = <div>
          <span id="selectable-text">This is some selectable text content</span>
        </div>;

        createTooltip({ container, value: tooltipContent });
        const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);
        await openTooltip(wrapper);

        // when - simulate text selection by creating a selection range
        const selectableText = domQuery('#selectable-text');
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(selectableText);
        selection.removeAllRanges();
        selection.addRange(range);

        // trigger mouse leave while text is selected
        fireEvent.mouseLeave(wrapper, { relatedTarget: document.body });

        // then - tooltip should remain visible due to active selection
        expect(domQuery('.bio-properties-panel-tooltip')).to.exist;

        // cleanup
        selection.removeAllRanges();
      });

    });


    it('should hide tooltip when clicking outside wrapper and tooltip', async function() {

      // given
      createTooltip({ container, showDelay: 50, hideDelay: 50 });
      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);
      await openTooltip(wrapper);

      // wait for useEffect to register the event listener
      await new Promise(resolve => setTimeout(resolve, 50));

      // create an element outside the tooltip
      const outsideElement = document.createElement('div');
      document.body.appendChild(outsideElement);

      // when - click outside both wrapper and tooltip
      fireEvent.mouseDown(outsideElement);

      // then
      await waitFor(() => expect(domQuery('.bio-properties-panel-tooltip')).to.not.exist);

      // cleanup
      document.body.removeChild(outsideElement);
    });


    it('should not hide tooltip when clicking on wrapper', async function() {

      // given
      createTooltip({ container });
      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);
      await openTooltip(wrapper);

      // when - click on wrapper
      fireEvent.mouseDown(wrapper);

      // then - tooltip should remain visible
      expect(domQuery('.bio-properties-panel-tooltip')).to.exist;
    });


    it('should not hide tooltip when clicking on tooltip content', async function() {

      // given
      createTooltip({ container });
      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);
      await openTooltip(wrapper);

      // when - click on tooltip itself
      const tooltip = domQuery('.bio-properties-panel-tooltip');
      fireEvent.mouseDown(tooltip);

      // then - tooltip should remain visible
      expect(domQuery('.bio-properties-panel-tooltip')).to.exist;
    });

  });


  describe('a11y', function() {

    it('should have no violations (tooltip not shown)', async function() {

      // given
      createTooltip({ container });

      const wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

      expect(wrapper).to.exist;

      // then
      await expectNoViolations(wrapper);
    });


    it('should have no violations (tooltip shown)', async function() {

      // given
      createTooltip({ container });

      // when
      let wrapper;

      await waitFor(() => {
        wrapper = domQuery('.bio-properties-panel-tooltip-wrapper', container);

        expect(wrapper).to.exist;
      });

      await openTooltip(wrapper);

      // then
      await expectNoViolations(wrapper);
    });

  });

});


// helpers ////////////////////

/**
 * @typedef {import('../../../src/components/entries/Tooltip.js').TooltipProps} TooltipProps
 */

/**
 * @param {TooltipProps & {
 *   value?: String,
 *   id?: String,
 *   tooltipConfig?: Object,
 *   getTooltipForId?: Function
 * }} props - All tooltip props plus test helpers
 */
function TooltipComponent(props) {
  const {
    value = 'tooltip text',
    id = 'componentId',
    tooltipConfig = {},
    getTooltipForId = ()=>{},
    parent,
    direction,
    position,
    showDelay = 10, // Fast delays for testing
    hideDelay = 10,
    focusable,
    children = <div id={ id }>foo</div>
  } = props;

  const tooltipContext = {
    tooltip: tooltipConfig,
    getTooltipForId
  };

  return (
    <TooltipContext.Provider value={ tooltipContext }>
      <Tooltip
        forId={ id }
        value={ value }
        parent={ parent }
        direction={ direction }
        position={ position }
        showDelay={ showDelay }
        hideDelay={ hideDelay }
        focusable={ focusable }
      >
        { children }
      </Tooltip>
    </TooltipContext.Provider>
  );
}

function TooltipWithParent() {
  const ref = useRef();

  return <div id="parent" ref={ ref }>
    <TooltipComponent parent={ ref } />
  </div>;
}

/**
 * @param {TooltipProps & {
 *   container?: HTMLElement,
 *   value?: *,
 *   id?: String,
 *   tooltipConfig?: Object,
 *   getTooltipForId?: Function
 * }} [options={}] - Configuration options for the tooltip (extends TooltipProps with test-specific properties)
 * @param {Function} [renderFn=render] - Render function to use (defaults to @testing-library/preact render)
 */
function createTooltip(options = {}, renderFn = render) {
  const {
    container
  } = options;

  return renderFn(<TooltipComponent { ...options } />,{ container });
}

