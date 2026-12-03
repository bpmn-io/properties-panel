import { expect } from 'chai';

import {
  render
} from '@testing-library/preact/pure';

import TestContainer from 'mocha-test-container-support';

import {
  query as domQuery
} from 'min-dom';

import {
  expectNoViolations,
  insertCoreStyles
} from 'test/TestHelper';

import { HeaderButton } from 'src/components/HeaderButton';
import { DropdownButton } from 'src/components/DropdownButton';

insertCoreStyles();


describe('<HeaderButton>', function() {

  let container;

  beforeEach(function() {
    container = TestContainer.get(this);
  });


  it('should render', function() {

    // when
    const rendered = render(<HeaderButton />, { container });

    const headerButtonNode = domQuery('.bio-properties-panel-group-header-button', rendered.container);

    // then
    expect(headerButtonNode).to.exist;
  });


  it('should keep label on a single line', function() {

    // when
    render(
      <div class="bio-properties-panel-group-header" style="width: 150px">
        <div class="bio-properties-panel-group-header-title">Template</div>
        <div class="bio-properties-panel-group-header-buttons">
          <DropdownButton menuItems={ [] }>
            <HeaderButton><span>Migration available</span></HeaderButton>
          </DropdownButton>
        </div>
      </div>,
      { container }
    );

    // then
    const header = domQuery('.bio-properties-panel-group-header', container);
    const button = domQuery('.bio-properties-panel-group-header-button', container);
    const label = domQuery('span', button);

    expect(label.getBoundingClientRect().height).to.be.at.most(button.getBoundingClientRect().height);
    expect(label.scrollWidth).to.be.above(label.clientWidth);
    expect(button.getBoundingClientRect().right).to.be.at.most(header.getBoundingClientRect().right);
  });


  describe('a11y', function() {

    it('should have no violations', async function() {

      // given
      this.timeout(5000);

      const { container: node } = render(<HeaderButton>foo</HeaderButton>, { container });

      // then
      await expectNoViolations(node);
    });

  });

});
