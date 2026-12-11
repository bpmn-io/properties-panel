import { expect } from 'chai';

import { renderHook } from '@testing-library/preact';

import {
  useAllDiagnostics,
  useDiagnosticClass,
  useDiagnostics,
  useDisplayedDiagnostic
} from 'src';

import {
  useGroupDiagnostic,
  useListDiagnostic
} from 'src/hooks/useDiagnostics';

import { DiagnosticsContext, ErrorsContext } from 'src/context';


describe('hooks/useDiagnostics', function() {

  describe('useDiagnostics', function() {

    it('should get diagnostics through context', function() {

      // given
      const diagnostic = { severity: 'warning', message: 'bar' };

      const diagnostics = {
        foo: [ diagnostic ]
      };

      // when
      const { result } = renderHook(() => useDiagnostics('foo'), {
        wrapper: WithContexts({ diagnostics })
      });

      // then
      expect(result.current).to.eql([ diagnostic ]);
    });


    it('should get no diagnostics for unknown entry', function() {

      // when
      const { result } = renderHook(() => useDiagnostics('foo'), {
        wrapper: WithContexts({})
      });

      // then
      expect(result.current).to.be.empty;
    });


    it('should fall back to deprecated errors', function() {

      // given
      const errors = {
        foo: 'bar'
      };

      // when
      const { result } = renderHook(() => useDiagnostics('foo'), {
        wrapper: WithContexts({ errors })
      });

      // then
      expect(result.current).to.eql([ { severity: 'error', message: 'bar' } ]);
    });


    it('should prefer diagnostics over deprecated errors', function() {

      // given
      const diagnostics = {
        foo: [ { severity: 'warning', message: 'diagnostic' } ]
      };

      const errors = {
        foo: 'error'
      };

      // when
      const { result } = renderHook(() => useDiagnostics('foo'), {
        wrapper: WithContexts({ diagnostics, errors })
      });

      // then
      expect(result.current).to.eql([ { severity: 'warning', message: 'diagnostic' } ]);
    });

  });


  describe('useAllDiagnostics', function() {

    it('should get diagnostics of all entries', function() {

      // given
      const diagnostics = {
        foo: [ { severity: 'error', message: 'foo' } ]
      };

      const errors = {
        bar: 'bar'
      };

      // when
      const { result } = renderHook(() => useAllDiagnostics(), {
        wrapper: WithContexts({ diagnostics, errors })
      });

      // then
      expect(result.current).to.eql({
        foo: [ { severity: 'error', message: 'foo' } ],
        bar: [ { severity: 'error', message: 'bar' } ]
      });
    });

  });


  describe('useDisplayedDiagnostic', function() {

    it('should get the most severe diagnostic of an entry', function() {

      // given
      const diagnostics = {
        foo: [
          { severity: 'warning', message: 'warning' },
          { severity: 'error', message: 'error' }
        ]
      };

      // when
      const { result } = renderHook(() => useDisplayedDiagnostic('foo'), {
        wrapper: WithContexts({ diagnostics })
      });

      // then
      expect(result.current).to.eql({ severity: 'error', message: 'error' });
    });


    it('should get null for unknown entry', function() {

      // when
      const { result } = renderHook(() => useDisplayedDiagnostic('foo'), {
        wrapper: WithContexts({})
      });

      // then
      expect(result.current).to.be.null;
    });


    it('should let local diagnostic outrank external one', function() {

      // given
      const diagnostics = {
        foo: [ { severity: 'warning', message: 'external' } ]
      };

      const localDiagnostic = { severity: 'error', message: 'local' };

      // when
      const { result } = renderHook(() => useDisplayedDiagnostic('foo', [ localDiagnostic ]), {
        wrapper: WithContexts({ diagnostics })
      });

      // then
      expect(result.current).to.eql(localDiagnostic);
    });


    it('should prefer external diagnostic on tie', function() {

      // given
      const diagnostics = {
        foo: [ { severity: 'error', message: 'external' } ]
      };

      // when
      const { result } = renderHook(() => useDisplayedDiagnostic('foo', [
        { severity: 'error', message: 'local' }
      ]), {
        wrapper: WithContexts({ diagnostics })
      });

      // then
      expect(result.current).to.eql({ severity: 'error', message: 'external' });
    });


    it('should ignore falsy local diagnostics', function() {

      // given
      const diagnostics = {
        foo: [ { severity: 'warning', message: 'external' } ]
      };

      // when
      const { result } = renderHook(() => useDisplayedDiagnostic('foo', [ null, undefined, '' ]), {
        wrapper: WithContexts({ diagnostics })
      });

      // then
      expect(result.current).to.eql({ severity: 'warning', message: 'external' });
    });


    it('should get local diagnostic without external ones', function() {

      // when
      const { result } = renderHook(() => useDisplayedDiagnostic('foo', [ 'local' ]), {
        wrapper: WithContexts({})
      });

      // then
      expect(result.current).to.eql({ severity: 'error', message: 'local' });
    });

  });


  describe('useDiagnosticClass', function() {

    function getClass(diagnostic) {
      return renderHook(() => useDiagnosticClass(diagnostic)).result.current;
    }


    it('should mark error', function() {
      expect(getClass({ severity: 'error', message: 'foo' })).to.eql('has-error');
    });


    it('should mark warning', function() {
      expect(getClass({ severity: 'warning', message: 'foo' })).to.eql('has-warning');
    });


    it('should not mark info', function() {
      expect(getClass({ severity: 'info', message: 'foo' })).not.to.exist;
    });


    it('should not mark without diagnostic', function() {
      expect(getClass(null)).not.to.exist;
    });

  });


  describe('useGroupDiagnostic', function() {

    it('should get the most severe diagnostic across a group\'s entries', function() {

      // given
      const diagnostics = {
        foo: [ { severity: 'warning', message: 'warning' } ],
        bar: [ { severity: 'error', message: 'error' } ]
      };

      const entries = [ { id: 'foo' }, { id: 'bar' } ];

      // when
      const { result } = renderHook(() => useGroupDiagnostic(entries), {
        wrapper: WithContexts({ diagnostics })
      });

      // then
      expect(result.current).to.eql({ severity: 'error', message: 'error' });
    });

  });


  describe('useListDiagnostic', function() {

    it('should get the most severe diagnostic across a list group\'s items', function() {

      // given
      const diagnostics = {
        foo: [ { severity: 'warning', message: 'warning' } ],
        bar: [ { severity: 'error', message: 'error' } ]
      };

      const items = [ { id: 'foo' }, { id: 'bar' } ];

      // when
      const { result } = renderHook(() => useListDiagnostic(items), {
        wrapper: WithContexts({ diagnostics })
      });

      // then
      expect(result.current).to.eql({ severity: 'error', message: 'error' });
    });

  });

});


// helpers //////////

function WithContexts({ diagnostics = {}, errors = {} }) {
  return function Wrapper(props) {
    const { children } = props;

    return (
      <DiagnosticsContext.Provider value={ { diagnostics } }>
        <ErrorsContext.Provider value={ { errors } }>
          { children }
        </ErrorsContext.Provider>
      </DiagnosticsContext.Provider>
    );
  };
}
