const url = new URL(import.meta.url)
url.protocol = 'ws:'
url.pathname = ''
const socket = new WebSocket(url)
socket.onclose = () => {
    document.body.innerHTML = "the connection was closed by the server."
}

(element => {
    (element => {
        element.innerText = 'pulse motor'
    })(element.appendChild(document.createElement('legend')));

    (element => {
        element.type = 'button'
        element.value = 'stop'
        element.style.width = '130px'
        element.onclick = () => {
            const xhr = new XMLHttpRequest()
            xhr.open('PUT', '/?stopChannel=2')
            xhr.send()
        }
        url.pathname = 'stopButtonDisabled'
        const disabledSocket = new WebSocket(url)
        disabledSocket.onmessage = event => {
            element.disabled = event.data
        }
    })(element.appendChild(document.createElement('input')));

    const dialogElement = document.createElement('dialog');
    const labelElement = dialogElement.appendChild(document.createElement('p'));
    const inputElement = document.createElement('input');
    let query = '';

    (element => {
        (element => {
            element.type = 'number'
            element.step = 'any'
            element.style.margin = '10px'
            element.style.width = '130px'
        })(dialogElement.appendChild(inputElement));

        (element => {
            element.type = 'button'
            element.value = 'ok'
            element.addEventListener('click', () => {
                dialogElement.close()

                const xhr = new XMLHttpRequest()
                xhr.open('PUT', `/?${query}${inputElement.value}`)
                xhr.send()
            })
        })(element.appendChild(document.createElement('input')));

        (element => {
            element.type = 'button'
            element.value = 'cancel'
            element.addEventListener('click', () => {
                dialogElement.close()
            })
        })(element.appendChild(document.createElement('input')));
    })(element.appendChild(dialogElement));

    (element => {
        url.pathname = 'pulseMotorTableInnerHTML'
        const innerHTMLSocket = new WebSocket(url)
        innerHTMLSocket.onmessage = (/** @type {MessageEvent} */event) => {
            element.innerHTML = event.data
        }
        // the links of setpoints and ranges carry href="#" only to look clickable
        element.onclick = ev => {
            if (/** @type {HTMLElement} */(ev.target).tagName === 'A') ev.preventDefault()
        }
        // mousedown, not click: the table is rebuilt every poll, which can swallow a click
        element.onmousedown = ev => {
            const clickedLink = /** @type {HTMLElement} */(ev.target)
            if (clickedLink.tagName !== 'A') return

            const clickedCell = /** @type {HTMLTableCellElement} */(clickedLink.parentElement)
            const clickedRow = /** @type {HTMLTableRowElement} */(clickedCell.parentElement)

            const output = clickedRow.cells[0].innerText
            if (clickedCell.cellIndex === 2) {
                labelElement.innerText = `pulse of ${output}`
                query = `${output}Destination=`
            } else {
                return
            }
            inputElement.value = clickedRow.cells[1].innerText
            dialogElement.showModal()
        }
    })(element.appendChild(document.createElement('table')));
})(document.body.appendChild(document.createElement('fieldset')));








(element => {
    (element => {
        element.innerText = 'slit'
    })(element.appendChild(document.createElement('legend')));

    (element => {
        (element => {
            (element => {
                (element => {
                    element.innerText = 'key'
                })(element.appendChild(document.createElement('th')));
                (element => {
                    element.innerText = 'magnitude'
                })(element.appendChild(document.createElement('th')));
                (element => {
                    element.innerText = 'destination'
                })(element.appendChild(document.createElement('th')));
                (element => {
                    element.innerText = 'unit'
                })(element.appendChild(document.createElement('th')));
            })(element.appendChild(document.createElement('tr')));

        })(element.appendChild(document.createElement('thead')));

        (element => {
            (element => {
                (element => {
                    element.innerText = 'center'
                })(element.appendChild(document.createElement('td')));

                (element => {
                    element.style.textAlign = 'right'
                    url.pathname = 'centerInMillimetersInnerText'
                    const innerTextSocket = new WebSocket(url)
                    innerTextSocket.onmessage = (/** @type {MessageEvent} */event) => {
                        element.innerText = event.data
                    }
                })(element.appendChild(document.createElement('td')));

                (element => {
                    element.style.textAlign = 'right';

                    (element => {
                        element.href = '#'

                        url.pathname = 'centerDestinationInnerText'
                        const innerTextSocket = new WebSocket(url)
                        innerTextSocket.onmessage = (/** @type {MessageEvent} */event) => {
                            element.innerText = event.data
                        }
                    })(element.appendChild(document.createElement('a')));
                })(element.appendChild(document.createElement('td')));

                (element => {
                    element.innerText = 'mm'
                })(element.appendChild(document.createElement('td')));
            })(element.appendChild(document.createElement('tr')));


            (element => {
                (element => {
                    element.innerText = 'width'
                })(element.appendChild(document.createElement('td')));

                (element => {
                    element.style.textAlign = 'right'

                    url.pathname = 'widthInMillimetersInnerText'
                    const innerTextSocket = new WebSocket(url)
                    innerTextSocket.onmessage = (/** @type {MessageEvent} */event) => {
                        element.innerText = event.data
                    }
                })(element.appendChild(document.createElement('td')));

                (element => {
                    element.style.textAlign = 'right';

                    (element => {
                        element.href = '#'

                        url.pathname = 'widthDestinationInnerText'
                        const innerTextSocket = new WebSocket(url)
                        innerTextSocket.onmessage = (/** @type {MessageEvent} */event) => {
                            element.innerText = event.data
                        }
                    })(element.appendChild(document.createElement('a')));
                })(element.appendChild(document.createElement('td')));

                (element => {
                    element.innerText = 'mm'
                })(element.appendChild(document.createElement('td')));
            })(element.appendChild(document.createElement('tr')));
        })(element.appendChild(document.createElement('tbody')));
    })(element.appendChild(document.createElement('table')));
})(document.body.appendChild(document.createElement('fieldset')));








