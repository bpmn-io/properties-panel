import { expect } from 'chai';

import { spy as sinonSpy } from 'sinon';

import {
  act,
  render,
  cleanup
} from '@testing-library/preact/pure';

import TestContainer from 'mocha-test-container-support';

import {
  query as domQuery,
  queryAll as domQueryAll
} from 'min-dom';

import {
  insertCoreStyles
} from 'test/TestHelper';

import EventBus from 'diagram-js/lib/core/EventBus';

import PropertiesPanel from 'src/PropertiesPanel';

import ListGroup from 'src/components/ListGroup';

import { TextFieldEntry } from 'src/components/entries';

import { useDiagnostics, useError } from 'src/hooks';

import {
  HeaderProvider,
  PlaceholderProvider
} from './mocks';

insertCoreStyles();

const noopElement = {
  id: 'foo',
  type: 'foo'
};

const noop = () => {};


describe('<PropertiesPanel>', function() {

  let container,
      parent;

  beforeEach(function() {
    parent = TestContainer.get(this);

    container = document.createElement('div');

    container.classList.add('properties-container');

    container.style.position = 'absolute';
    container.style.right = '0';

    parent.appendChild(container);
  });


  afterEach(cleanup);

  it('should render (no element)', function() {

    // given
    const result = createPropertiesPanel({ container });

    // then
    const placeholder = domQuery('.bio-properties-panel-placeholder', result.container);
    const placeholderIcon = domQuery('.bio-properties-panel-placeholder', result.container);
    const placeholderText = domQuery('.bio-properties-panel-placeholder-text', placeholder);

    expect(placeholder).to.exist;
    expect(placeholderIcon).to.exist;
    expect(placeholderText.innerText).to.eql('empty');
  });


  it('should render (multiple elements)', function() {

    // given
    const result = createPropertiesPanel({
      container,
      element: [ noopElement, noopElement ]
    });

    // then
    const placeholder = domQuery('.bio-properties-panel-placeholder', result.container);
    const placeholderIcon = domQuery('.bio-properties-panel-placeholder', result.container);
    const placeholderText = domQuery('.bio-properties-panel-placeholder-text', placeholder);

    expect(placeholder).to.exist;
    expect(placeholderIcon).to.exist;
    expect(placeholderText.innerText).to.eql('multiple');
  });


  it('should not throw - no placeholder provider', function() {

    // when
    const result = createPropertiesPanel({
      container,
      placeholderProvider: null
    });

    // then
    const placeholder = domQuery('.bio-properties-panel-placeholder', result.container);

    expect(placeholder).to.not.exist;
  });


  it('should render', function() {

    // given
    const result = createPropertiesPanel({ container, element: noopElement });

    // then
    expect(domQuery('.bio-properties-panel-header', result.container)).to.exist;
    expect(domQuery('.bio-properties-panel-scroll-container', result.container)).to.exist;
  });


  it('should not render header - no header provider', function() {

    // when
    const result = createPropertiesPanel({
      container,
      element: noopElement,
      headerProvider: null
    });

    // then
    expect(domQuery('.bio-properties-panel-header', result.container)).to.not.exist;
    expect(domQuery('.bio-properties-panel-scroll-container', result.container)).to.exist;
  });


  it('should not render header - header provider omitted', function() {

    // when
    const result = render(
      <PropertiesPanel
        element={ noopElement }
        groups={ [] } />,
      { container }
    );

    // then
    expect(domQuery('.bio-properties-panel-header', result.container)).to.not.exist;
    expect(domQuery('.bio-properties-panel-scroll-container', result.container)).to.exist;
  });


  describe('groups', function() {

    it('should render groups', function() {

      // given
      const groups = [
        {
          id: 'group-1',
          label: 'Group 1',
          entries: []
        },
        {
          id: 'group-2',
          label: 'Group 2',
          entries: []
        },
        {
          id: 'group-3',
          label: 'Group 3',
          entries: []
        }
      ];

      // when
      const result = createPropertiesPanel({ container, element: noopElement, groups });

      // then
      expect(domQueryAll('.bio-properties-panel-group', result.container)).to.have.length(3);
    });


    it('should render entries', function() {

      // given
      const groups = [
        {
          id: 'foo',
          label: 'Group 1',
          entries: [
            {
              id: 'entry-1',
              component: TestEntry
            },
            {
              id: 'entry-2',
              component: TestEntry
            },
            {
              id: 'entry-3',
              component: TestEntry
            }
          ]
        }
      ];

      // when
      const result = createPropertiesPanel({ container, element: noopElement, groups });

      const group = domQuery('[data-group-id="group-foo"]', result.container);

      // then
      expect(group).to.exist;

      expect(domQueryAll('.bio-properties-panel-entry', group)).to.have.length(3);
    });


    it('should render list groups', function() {

      // given
      const groups = [
        {
          id: 'group-1',
          label: 'Group 1',
          component: ListGroup,
          items: [
            {
              id: 'item-1',
              label: 'Item 1',
              entries: [
                {
                  id: 'entry-1',
                  component: TestEntry
                },
                {
                  id: 'entry-2',
                  component: TestEntry
                },
                {
                  id: 'entry-3',
                  component: TestEntry
                }
              ]
            },
            {
              id: 'item-2',
              label: 'Item 2',
              entries: []
            },
            {
              id: 'item-3',
              label: 'Item 3',
              entries: []
            }
          ]
        }
      ];

      // when
      const result = createPropertiesPanel({ container, element: noopElement, groups });

      // then
      expect(domQueryAll('.bio-properties-panel-list', result.container)).to.have.length(1);
      expect(domQueryAll('.bio-properties-panel-list-item', result.container)).to.have.length(3);
    });


    it('should render inside defined group component', function() {

      // given
      const groups = [
        {
          id: 'group-1',
          label: 'Group 1',
          entries: [],
          component: TestGroup
        }
      ];

      // when
      const result = createPropertiesPanel({ container, element: noopElement, groups });

      // then
      expect(domQuery('.foo-group', result.container)).to.exist;
    });

  });


  describe('layout context', function() {
    describe('list items', function() {
      let groups, layoutChanged, options;

      beforeEach(function() {
        groups = [
          {
            id: 'list',
            label: 'List',
            component: ListGroup,
            shouldOpen: true,
            items: [
              {
                id: 'item-1',
                label: 'Item 1',
                persistOpen: true,
                entries: [ { id: 'entry-1', component: TestEntry } ]
              }
            ]
          }
        ];
        layoutChanged = sinonSpy();
        options = {
          container,
          element: noopElement,
          groups,
          layoutChanged
        };
      });

      function isItemOpen(id = 'item-1') {
        return domQuery(`[data-entry-id="${id}"]`, container).classList.contains('open');
      }

      function toggleItem() {
        return act(() => {
          domQuery('.bio-properties-panel-collapsible-entry-header', container).click();
        });
      }

      it('should use local expansion by default', function() {
        delete groups[0].items[0].persistOpen;

        createPropertiesPanel({
          ...options,
          layoutConfig: { entries: { 'item-1': { open: true } } }
        });

        expect(isItemOpen()).to.be.false;
        toggleItem();

        expect(isItemOpen()).to.be.true;
        expect(layoutChanged).to.have.been.calledOnce;
      });

      it('should restore saved expansion', function() {
        createPropertiesPanel({
          ...options,
          layoutConfig: { entries: { 'item-1': { open: true } } }
        });

        expect(isItemOpen()).to.be.true;
      });

      it('should persist opening and closing', async function() {
        createPropertiesPanel(options);

        await toggleItem();

        expect(isItemOpen()).to.be.true;

        expect(layoutChanged.lastCall.args[0]).to.eql({
          entries: { 'item-1': { open: true } }
        });

        await toggleItem();

        expect(isItemOpen()).to.be.false;
        expect(layoutChanged.lastCall.args[0]).to.eql({
          entries: { 'item-1': { open: false } }
        });
      });

      it('should react to external layout changes', function() {
        const { rerender } = createPropertiesPanel(options);

        createPropertiesPanel({
          ...options,
          layoutConfig: { entries: { 'item-1': { open: true } } }
        }, rerender);

        expect(isItemOpen()).to.be.true;

        createPropertiesPanel({
          ...options,
          layoutConfig: { entries: { 'item-1': { open: false } } }
        }, rerender);

        expect(isItemOpen()).to.be.false;
      });
    });

    it('should notify on initial layout loaded', function() {

      // given
      const layoutConfig = {
        open: true,
        foo: 'bar'
      };

      const layoutChangedSpy = sinonSpy();

      // when
      createPropertiesPanel({
        container,
        element: noopElement,
        layoutConfig,
        layoutChanged: layoutChangedSpy
      });

      // then
      expect(layoutChangedSpy).to.have.been.calledOnce;
      expect(layoutChangedSpy).to.have.been.calledWith(layoutConfig);
    });


    it('should notify on initial layout loaded (default layout)', async function() {

      // given
      const DEFAULT_LAYOUT = {};
      const layoutChangedSpy = sinonSpy();

      // when
      createPropertiesPanel({
        container,
        element: noopElement,
        layoutChanged: layoutChangedSpy
      });

      // then
      expect(layoutChangedSpy).to.have.been.calledOnce;
      expect(layoutChangedSpy).to.have.been.calledWith(DEFAULT_LAYOUT);
    });


    it('should notify on layout changed', async function() {

      // given
      const groups = [
        {
          id: 'foo',
          entries: []
        }
      ];

      const layoutChangedSpy = sinonSpy();

      // when
      const result = createPropertiesPanel({
        container,
        element: noopElement,
        groups,
        layoutChanged: layoutChangedSpy
      });

      const group = domQuery('[data-group-id="group-foo"]', result.container);
      const header = domQuery('.bio-properties-panel-group-header', group);

      // when
      await act(() => {
        header.click();
      });

      // then
      expect(layoutChangedSpy).to.have.been.calledTwice;
      expect(layoutChangedSpy).to.have.been.calledWith({
        groups: {
          [ groups[0].id ]: { open: true }
        }
      });
    });


    it('should notify on external layout change', async function() {

      // given
      const initialLayoutConfig = {
        open: true,
        foo: 'bar'
      };

      const layoutChangedSpy = sinonSpy();

      const options = {
        container,
        element: noopElement,
        layoutConfig: initialLayoutConfig,
        layoutChanged: layoutChangedSpy,
      };

      const { rerender } = createPropertiesPanel(options);

      // when
      const updatedLayoutConfig = {
        open: false,
        foo: 'baz'
      };

      createPropertiesPanel({
        ...options,
        layoutConfig: updatedLayoutConfig
      }, rerender);

      // then
      expect(layoutChangedSpy).to.have.been.calledWith(updatedLayoutConfig);
    });


    it('should use actual layout state in setLayoutForKey handler', async function() {

      // given
      const groups = [
        {
          id: 'group-1',
          label: 'Group 1',
          entries: []
        },
        {
          id: 'group-2',
          label: 'Group 2',
          entries: []
        }
      ];

      const layoutChangedSpy = sinonSpy();

      const initialLayoutConfig = {
        open: false,
        width: 430
      };

      const options = {
        container,
        element: noopElement,
        groups,
        layoutConfig: initialLayoutConfig,
        layoutChanged: layoutChangedSpy
      };

      const { rerender } = createPropertiesPanel(options);

      // when
      const updatedLayoutConfig = {
        open: true,
        width: 330,
        groups: {
          'group-1': { open: true }
        }
      };

      createPropertiesPanel({
        ...options,
        layoutConfig: updatedLayoutConfig
      }, rerender);

      const result = { container };

      // when
      const group2 = domQuery('[data-group-id="group-group-2"]', result.container);
      const header2 = domQuery('.bio-properties-panel-group-header', group2);

      await act(() => {
        header2.click();
      });

      // then
      expect(layoutChangedSpy).to.have.been.calledWith({
        open: true,
        width: 330,
        groups: {
          'group-1': { open: true },
          'group-2': { open: true },
        }
      });
    });

  });


  describe('description context', function() {

    it('should notify on description loaded', function() {

      // given
      const descriptionConfig = {
        input1: (element, translate) => undefined
      };

      const descriptionLoadedSpy = sinonSpy();

      // when
      createPropertiesPanel({
        container,
        element: noopElement,
        descriptionConfig,
        descriptionLoaded: descriptionLoadedSpy
      });

      // then
      expect(descriptionLoadedSpy).to.have.been.calledOnce;
      expect(descriptionLoadedSpy).to.have.been.calledWith(descriptionConfig);
    });


    it('should use default config, given no config provided', async function() {

      // given
      const descriptionLoadedSpy = sinonSpy();

      // when
      createPropertiesPanel({
        container,
        element: noopElement,
        descriptionLoaded: descriptionLoadedSpy
      });


      // then
      expect(descriptionLoadedSpy).to.have.been.calledOnce;
      expect(descriptionLoadedSpy).to.have.been.calledWith({});
    });

  });


  describe('diagnostics', function() {

    const groups = [
      {
        id: 'group-1',
        label: 'Group 1',
        entries: [
          { id: 'entry-1', component: DiagnosticsEntry }
        ]
      }
    ];

    it('should set diagnostics through event', function() {

      // given
      const eventBus = new EventBus();

      const result = createPropertiesPanel({ container, element: noopElement, groups, eventBus });

      // when
      act(() => eventBus.fire('propertiesPanel.setDiagnostics', {
        diagnostics: {
          'entry-1': [ { severity: 'warning', message: 'bar' } ]
        }
      }));

      // then
      expect(domQuery('.diagnostics', result.container).textContent).to.eql('warning:bar');
    });


    it('should expose deprecated errors as diagnostics', function() {

      // given
      const eventBus = new EventBus();

      const result = createPropertiesPanel({ container, element: noopElement, groups, eventBus });

      // when
      act(() => eventBus.fire('propertiesPanel.setErrors', {
        errors: { 'entry-1': 'bar' }
      }));

      // then
      expect(domQuery('.diagnostics', result.container).textContent).to.eql('error:bar');
    });


    it('should expose errors to deprecated consumers', function() {

      // given
      const eventBus = new EventBus();

      const result = createPropertiesPanel({ container, element: noopElement, groups, eventBus });

      // when
      act(() => eventBus.fire('propertiesPanel.setDiagnostics', {
        diagnostics: {
          'entry-1': [ { severity: 'error', message: 'bar' } ]
        }
      }));

      // then
      expect(domQuery('.error', result.container).textContent).to.eql('bar');
    });


    it('should NOT expose warnings to deprecated consumers', function() {

      // given
      const eventBus = new EventBus();

      const result = createPropertiesPanel({ container, element: noopElement, groups, eventBus });

      // when
      act(() => eventBus.fire('propertiesPanel.setDiagnostics', {
        diagnostics: {
          'entry-1': [ { severity: 'warning', message: 'bar' } ]
        }
      }));

      // then
      expect(domQuery('.error', result.container).textContent).to.be.empty;
    });


    it('should replace diagnostics when errors are set afterwards', function() {

      // given
      const eventBus = new EventBus();

      const result = createPropertiesPanel({ container, element: noopElement, groups, eventBus });

      act(() => eventBus.fire('propertiesPanel.setDiagnostics', {
        diagnostics: {
          'entry-1': [ { severity: 'warning', message: 'old diagnostic' } ]
        }
      }));

      // when
      act(() => eventBus.fire('propertiesPanel.setErrors', {
        errors: { 'entry-1': 'new error' }
      }));

      // then
      expect(domQuery('.diagnostics', result.container).textContent).to.eql('error:new error');
    });


    it('should replace errors when diagnostics are set afterwards', function() {

      // given
      const eventBus = new EventBus();

      const result = createPropertiesPanel({ container, element: noopElement, groups, eventBus });

      act(() => eventBus.fire('propertiesPanel.setErrors', {
        errors: { 'entry-1': 'old error' }
      }));

      // when
      act(() => eventBus.fire('propertiesPanel.setDiagnostics', {
        diagnostics: {
          'entry-1': [ { severity: 'warning', message: 'new diagnostic' } ]
        }
      }));

      // then
      expect(domQuery('.diagnostics', result.container).textContent).to.eql('warning:new diagnostic');
      expect(domQuery('.error', result.container).textContent).to.be.empty;
    });



    describe('action', function() {

      const textGroups = [
        {
          id: 'group-1',
          label: 'Group 1',
          entries: [
            { id: 'entry-1', component: TextFieldComponent },
            { id: 'entry-2', component: TextFieldComponent }
          ]
        }
      ];

      const diagnostics = {
        'entry-1': [ {
          severity: 'error',
          message: 'bar',
          action: { label: 'Fix', onClick: () => {} }
        } ]
      };

      const layoutConfig = { groups: { 'group-1': { open: true } } };

      let eventBus, result;

      beforeEach(function() {
        eventBus = new EventBus();

        result = createPropertiesPanel({ container, element: noopElement, groups: textGroups, eventBus, layoutConfig });

        act(() => eventBus.fire('propertiesPanel.setDiagnostics', { diagnostics }));
      });


      it('should restore focus to field if diagnostic is removed through event', function() {

        // given
        domQuery('.bio-properties-panel-diagnostic-action', result.container).focus();

        // when
        act(() => eventBus.fire('propertiesPanel.setDiagnostics', { diagnostics: {} }));

        // then
        expect(document.activeElement).to.equal(domQuery('#bio-properties-panel-entry-1', result.container));
      });


      it('should keep focus elsewhere if diagnostic is removed through event', function() {

        // given
        const other = domQuery('#bio-properties-panel-entry-2', result.container);

        other.focus();

        // when
        act(() => eventBus.fire('propertiesPanel.setDiagnostics', { diagnostics: {} }));

        // then
        expect(document.activeElement).to.equal(other);
      });

    });
  });


  describe('tooltip context', function() {

    it('should notify on tooltip loaded', function() {

      // given
      const tooltipConfig = {
        input1: (element, translate) => undefined
      };

      const tooltipLoadedSpy = sinonSpy();

      // when
      createPropertiesPanel({
        container,
        element: noopElement,
        tooltipConfig,
        tooltipLoaded: tooltipLoadedSpy
      });

      // then
      expect(tooltipLoadedSpy).to.have.been.calledOnce;
      expect(tooltipLoadedSpy).to.have.been.calledWith(tooltipConfig);
    });

    it('should use default config, given no config provided', async function() {

      // given
      const tooltipLoadedSpy = sinonSpy();

      // when
      createPropertiesPanel({
        container,
        element: noopElement,
        tooltipLoaded: tooltipLoadedSpy
      });


      // then
      expect(tooltipLoadedSpy).to.have.been.calledOnce;
      expect(tooltipLoadedSpy).to.have.been.calledWith({});
    });

  });

});


// helpers //////////

function createPropertiesPanel(options = {}, renderFn = render) {

  const {
    container,
    element,
    headerProvider = HeaderProvider,
    placeholderProvider = PlaceholderProvider,
    groups = [],
    layoutConfig,
    layoutChanged = noop,
    descriptionConfig,
    descriptionLoaded = noop,
    tooltipConfig,
    tooltipLoaded = noop,
    eventBus
  } = options;

  return renderFn(
    <PropertiesPanel
      element={ element }
      headerProvider={ headerProvider }
      placeholderProvider={ placeholderProvider }
      groups={ groups }
      layoutConfig={ layoutConfig }
      layoutChanged={ layoutChanged }
      descriptionConfig={ descriptionConfig }
      descriptionLoaded={ descriptionLoaded }
      tooltipConfig={ tooltipConfig }
      tooltipLoaded={ tooltipLoaded }
      eventBus={ eventBus }
    />,
    {
      container
    }
  );
}

function TextFieldComponent(props) {
  const { id, element } = props;

  return TextFieldEntry({
    id,
    element,
    label: id,
    debounce: fn => fn,
    getValue: () => '',
    setValue: noop
  });
}

function DiagnosticsEntry(props) {
  const { id = 'entry-1' } = props;

  const diagnostics = useDiagnostics(id);
  const error = useError(id);

  return <div class="bio-properties-panel-entry" data-entry-id={ id }>
    <span class="diagnostics">
      { diagnostics.map(({ severity, message }) => `${ severity }:${ message }`).join(',') }
    </span>
    <span class="error">{ error || '' }</span>
  </div>;
}

function TestEntry(props) {
  const {
    id = 'entry-1',
    value = 'foo'
  } = props;

  return <div class="bio-properties-panel-entry" data-entry-id={ id }>
    <input class="bio-properties-panel-input" value={ value } />
  </div>;
}

function TestGroup() {
  return <div class="foo-group">foo</div>;
}
