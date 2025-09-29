export default {
    props: ["value"],
    render(h) {
        return h('div', [
            h('input', {
                class: 'form-control',
                attrs: {
                    type: 'text'
                },
                domProps: {
                    value: this.displayValue
                },
                on: {
                    input: (event) => {
                        this.displayValue = event.target.value;
                    },
                    blur: () => {
                        this.isInputActive = false;
                    },
                    focus: () => {
                        this.isInputActive = true;
                    }
                }
            })
        ]);
    },
    data: function() {
        return {
            isInputActive: false
        }
    },
    computed: {
        displayValue: {
            get: function() {
                let newValue = Math.round(this.value * 1000) / 1000;
                newValue = newValue.toString().replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, " ");
                return newValue;
            },
            set: function(modifiedValue) {
                let newValue = parseFloat(modifiedValue.toString().replace(' ', '').replace(',', '.'));
                if (isNaN(newValue)) {
                    newValue = 0;
                }
                this.$emit('input', newValue);
            }
        }
    }
}