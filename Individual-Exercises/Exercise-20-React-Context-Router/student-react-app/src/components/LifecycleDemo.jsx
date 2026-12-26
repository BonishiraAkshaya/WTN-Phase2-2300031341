import { Component } from 'react';

class LifecycleDemo extends Component {
  state = {
    count: 0
  };

  componentDidMount() {
    console.log('Class component mounted');
  }

  componentDidUpdate() {
    console.log('Class component updated');
  }

  componentWillUnmount() {
    console.log('Class component unmounted');
  }

  render() {
    return (
      <div className="card">
        <h2>Class Component Lifecycle</h2>

        <p>Count: {this.state.count}</p>

        <button
          onClick={() =>
            this.setState(prev => ({
              count: prev.count + 1
            }))
          }
        >
          Increase Count
        </button>
      </div>
    );
  }
}

export default LifecycleDemo;