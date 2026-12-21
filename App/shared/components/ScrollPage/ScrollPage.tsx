import React, { useRef } from 'react';
import styles from "./ScrollPage.module.scss";
import Box from "@ui/Box/Box";
import * as Tabs from "@radix-ui/react-tabs";

interface TabTriggerProps {
  value: string;
  label: string;
}

function ScrollExample() {
  const targetSectionRef = useRef(null);
  const anotherSectionRef = useRef(null);

  const scrollTo = (ref: React.RefObject<HTMLElement>, align: ScrollLogicalPosition = 'start') => {
    if (ref.current) {
      ref.current.scrollIntoView({
        behavior: 'smooth',
        block: align,
      });
    }
  };

  function TabTriggerNew(props: TabTriggerProps) {
    return (
      <Tabs.Trigger className={styles.TabTriggerNew} value={props.value}>
        {props.label}
      </Tabs.Trigger>
    );
  };

  return (
    <div>
      <h1 style={{ textAlign: 'center' }}>Scroll Example</h1>

      <Box className="d-md-flex justify-content-md-between align-items-center">
                            <Box className={""}>
                              <Box className={`${styles.TabListBg}`}>
                                <Tabs.List className={styles.TabListsmall} aria-label="TrailingReturns">
                                  <TabTriggerNew value="RollingReturn" label="Rolling Return" />
                                  <TabTriggerNew value="SIPReturn" label="SIP Return" />
                                  <TabTriggerNew value="SWPCalculator" label="SWP Calculator" />
                                </Tabs.List>
                              </Box>
                            </Box>
                            </Box>


      <div className={`${styles.TabListBg}`}>
      <div className={`${styles.TabListsmall}`}>
        <div onClick={() => scrollTo(targetSectionRef)} style={{ marginRight: 10 }}>
        Rolling Return
        </div>
        <button onClick={() => scrollTo(anotherSectionRef, 'center')}>
        SIP Return
        </button>
        <button onClick={() => scrollTo(anotherSectionRef, 'center')}>
        SWP Calculator
        </button>
        </div>
      </div>

      {/* Scroll padding space */}
      {/* <div style={{ height: '100vh', background: '#eee', padding: '20px' }}>
        <p>Scroll down to see the target section...</p>
      </div>

      <div style={{ height: '100vh', background: '#ddd', padding: '20px' }}>
        <p>Keep scrolling...</p>
      </div> */}

      <section ref={targetSectionRef} style={{ height: '100vh', background: '#cce', padding: '20px' }}>
        <h2>Target Section</h2>
        <p>This is the section we want to jump to.</p>
      </section>

      <div style={{ height: '100vh', background: '#bbb', padding: '20px' }}>
        <p>More content in between...</p>
      </div>

      <section ref={anotherSectionRef} style={{ height: '100vh', background: '#ecc', padding: '20px' }}>
        <h2>Another Section</h2>
        <p>This is another section to jump to.</p>
      </section>

      <div style={{ height: '100vh', background: '#999', padding: '20px' }}>
        <p>End of the page.</p>
      </div>
    </div>
  );
}

export default ScrollExample;
