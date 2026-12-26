import { useEffect } from "react";

function withLogger(WrappedComponent) {
  function LoggedComponent(props) {
    useEffect(() => {
      console.log(`${WrappedComponent.name} mounted`);

      return () => {
        console.log(`${WrappedComponent.name} unmounted`);
      };
    }, []);

    return <WrappedComponent {...props} />;
  }

  return LoggedComponent;
}

export default withLogger;